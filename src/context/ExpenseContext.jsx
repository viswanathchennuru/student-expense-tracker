import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { useNotifications } from "./NotificationContext";
import { toast } from "react-hot-toast";
import { db } from "../firebase/firebase";
import { formatCurrency } from "../utils/format";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  setDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";

const ExpenseContext = createContext();

export const ExpenseProvider = ({ children }) => {
  const { currentUser, isFirebaseReady } = useAuth();
  const { createNotification } = useNotifications();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentBudget, setCurrentBudget] = useState(0);

  useEffect(() => {
    if (!currentUser) {
      setExpenses([]);
      setLoading(false);
      return;
    }

    if (!isFirebaseReady || !db) {
      console.error(
        "[Expenses] Firestore unavailable — check frontend/.env configuration."
      );
      setLoading(false);
      return;
    }

    setLoading(true);

    const expensesRef = collection(db, "expenses");
    const expensesQuery = query(
      expensesRef,
      where("userId", "==", currentUser.uid)
    );

    const unsubscribeExpenses = onSnapshot(
      expensesQuery,
      (snapshot) => {
        const expenseData = [];
        snapshot.forEach((docSnap) => {
          expenseData.push({ id: docSnap.id, ...docSnap.data() });
        });
        expenseData.sort((a, b) => new Date(b.date) - new Date(a.date));
        setExpenses(expenseData);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching Firestore expenses:", error);
        setLoading(false);
      }
    );

    const userDocRef = doc(db, "users", currentUser.uid);

    const unsubscribeUser = onSnapshot(
      userDocRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setCurrentBudget(data.monthlyBudget ?? 0);
        } else {
          setCurrentBudget(0);
        }
        setLoading(false);
        console.log("[Budget] Loaded from Firestore");
      },
      (error) => {
        console.error("Error fetching Firestore user budget:", error);
        setLoading(false);
      }
    );

    return () => {
      unsubscribeExpenses();
      unsubscribeUser();
    };
  }, [currentUser, isFirebaseReady]);

  const assertFirestoreReady = () => {
    if (!currentUser) throw new Error("Must be logged in.");
    if (!isFirebaseReady || !db) {
      throw new Error(
        "Firestore is not configured. Add valid Firebase credentials to frontend/.env."
      );
    }
  };

  const addExpense = async (expense) => {
    assertFirestoreReady();

    const newExpense = {
      userId: currentUser.uid,
      title: expense.title,
      amount: parseFloat(expense.amount),
      category: expense.category,
      date: expense.date,
      createdAt: serverTimestamp(),
    };

    const expensesRef = collection(db, "expenses");
    const docRef = await addDoc(expensesRef, newExpense);
    
    // Trigger in-app notification
    await createNotification(
      "📝 Expense Added",
      `Expense "${expense.title}" of ${formatCurrency(parseFloat(expense.amount))} added.`,
      "success"
    );

    // Show toast
    toast.success(`Expense "${expense.title}" added!`);

    // Show foreground notification for Expense Added
    showLocalNotification(
      "Expense Added",
      "Your expense has been recorded successfully."
    );

    return docRef.id;
  };

  const updateExpense = async (id, updatedFields) => {
    assertFirestoreReady();

    const cleanedData = {
      title: updatedFields.title,
      amount: parseFloat(updatedFields.amount),
      category: updatedFields.category,
      date: updatedFields.date,
      updatedAt: serverTimestamp(),
    };

    const docRef = doc(db, "expenses", id);
    await updateDoc(docRef, cleanedData);
  };

  const deleteExpense = async (id) => {
    assertFirestoreReady();
    const expenseToDelete = expenses.find((e) => e.id === id);
    const expenseTitle = expenseToDelete ? expenseToDelete.title : "Unknown";
    const expenseAmount = expenseToDelete ? expenseToDelete.amount : 0;

    const docRef = doc(db, "expenses", id);
    await deleteDoc(docRef);

    // Trigger in-app notification
    await createNotification(
      "🗑️ Expense Deleted",
      `Expense "${expenseTitle}" of ${formatCurrency(parseFloat(expenseAmount))} deleted.`,
      "info"
    );

    // Show toast
    toast.error(`Expense "${expenseTitle}" deleted.`);
  };

  const updateMonthlyBudget = async (amount, month, year) => {
    assertFirestoreReady();

    const budgetValue = parseFloat(amount);
    const userDocRef = doc(db, "users", currentUser.uid);

    await setDoc(userDocRef, {
      monthlyBudget: budgetValue,
      updatedAt: serverTimestamp(),
    }, { merge: true });

    setCurrentBudget(budgetValue);
    console.log("[Budget] Saved to Firestore");
    console.log("[Budget] Updated");
  };

  const showLocalNotification = (title, body) => {
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "granted") {
        try {
          new Notification(title, {
            body,
            icon: "/favicon.svg",
            badge: "/favicon.svg"
          });
          console.log(`[FCM] Local notification shown: "${title}" - "${body}"`);
        } catch (err) {
          console.error("[FCM] Error showing native local notification:", err);
        }
      }
    }
  };

  const checkBudgetThresholds = async (expensesList, budgetValue, userId) => {
    if (!userId || !budgetValue) return;

    const today = new Date();
    const thisMonth = today.getMonth() + 1;
    const thisYear = today.getFullYear();

    const monthlyExpenses = expensesList
      .filter((e) => {
        const expDate = new Date(e.date);
        return expDate.getMonth() + 1 === thisMonth && expDate.getFullYear() === thisYear;
      })
      .reduce((acc, curr) => acc + curr.amount, 0);

    const storageKey80 = `fcm_alert_80_${userId}_${budgetValue}_${thisMonth}_${thisYear}`;
    const storageKeyExceeded = `fcm_alert_exceeded_${userId}_${budgetValue}_${thisMonth}_${thisYear}`;

    // Check 80% threshold: totalExpenses >= monthlyBudget * 0.8
    if (monthlyExpenses >= budgetValue * 0.8 && monthlyExpenses <= budgetValue) {
      const hasWarned80 = localStorage.getItem(storageKey80);
      if (!hasWarned80) {
        localStorage.setItem(storageKey80, "true");

        // Console log: [Budget] Warning triggered
        console.log("[Budget] Warning triggered");

        // Trigger in-app notification
        await createNotification(
          "💰 Budget Alert",
          "You have used 80% of your monthly budget.",
          "warning"
        );

        // Show toast
        toast("💰 Budget Alert: You have used 80% of your monthly budget.", {
          id: "budget-warning-toast"
        });
      }
    }

    // Check Exceeded threshold: totalExpenses > monthlyBudget
    if (monthlyExpenses > budgetValue) {
      const hasWarnedExceeded = localStorage.getItem(storageKeyExceeded);
      if (!hasWarnedExceeded) {
        localStorage.setItem(storageKeyExceeded, "true");
        // Silence the 80% alert for this budget context
        localStorage.setItem(storageKey80, "true");

        // Console log: [Budget] Exceeded triggered
        console.log("[Budget] Exceeded triggered");

        // Trigger in-app notification
        await createNotification(
          "⚠️ Budget Exceeded",
          "You have exceeded your monthly budget.",
          "danger"
        );

        // Show toast
        toast.error("⚠️ Budget Exceeded: You have exceeded your monthly budget.", {
          id: "budget-exceeded-toast"
        });
      }
    }
  };

  useEffect(() => {
    if (currentUser && !loading && currentBudget) {
      checkBudgetThresholds(expenses, currentBudget, currentUser.uid);
    }
  }, [expenses, currentBudget, currentUser, loading]);

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        currentBudget,
        loading,
        addExpense,
        updateExpense,
        deleteExpense,
        updateMonthlyBudget,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
};

export const useExpenses = () => useContext(ExpenseContext);
