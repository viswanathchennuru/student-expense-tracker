import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useExpenses } from "../context/ExpenseContext";
import { Link, useLocation } from "react-router-dom";
import { 
  TrendingUp, 
  IndianRupee,
  Calendar, 
  ArrowRight, 
  Plus, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Sparkles
} from "lucide-react";
import { formatCurrency } from "../utils/format";
import { Pie } from "react-chartjs-2";
import { 
  Chart as ChartJS, 
  ArcElement, 
  Tooltip, 
  Legend 
} from "chart.js";
import { toast } from "react-hot-toast";

// Register Chart.js elements
ChartJS.register(ArcElement, Tooltip, Legend);

const Dashboard = () => {
  const { currentUser } = useAuth();
  const location = useLocation();
  const accessDenied = location.state?.accessDenied;
  const { 
    expenses, 
    currentBudget, 
    addExpense, 
    updateMonthlyBudget 
  } = useExpenses();

  // Quick Add Form States
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [isAdding, setIsAdding] = useState(false);

  // Budget Modal States
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [newBudgetInput, setNewBudgetInput] = useState(currentBudget.toString());
  const [budgetError, setBudgetError] = useState("");

  // Backend Tips Integration State
  const [tips, setTips] = useState([]);
  const [activeTipIndex, setActiveTipIndex] = useState(0);

  React.useEffect(() => {
    fetch("http://localhost:5000/api/tips")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setTips(data);
        } else {
          throw new Error("Invalid tips response");
        }
      })
      .catch((err) => {
        console.warn("Backend API offline or CORS blocked. Loading local fallback tips.", err);
        setTips([
          {
            id: 1,
            title: "The 50/30/20 Budgeting Rule",
            category: "Methodology",
            content: "Allocate 50% of your allowance to Needs (rent, books, groceries), 30% to Wants (entertainment, dining out), and 20% to Savings or paying off student loans."
          },
          {
            id: 2,
            title: "Utilize Student Discounts",
            category: "Savings",
            content: "Always ask if a vendor offers student discounts. Subscriptions like Spotify, GitHub, Notion, Amazon, and public transit offer discounts that save hundreds annually."
          },
          {
            id: 3,
            title: "Meal Prepping is a Game Changer",
            category: "Food",
            content: "Avoid ordering food online regularly. Spending 2 hours meal prepping on Sunday can reduce your weekly food expenditures by up to 60%."
          }
        ]);
      });
  }, []);

  const handleNextTip = () => {
    setActiveTipIndex((prev) => (prev + 1) % tips.length);
  };

  // Calculations
  const totalExpenses = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  const today = new Date();
  const thisMonth = today.getMonth() + 1;
  const thisYear = today.getFullYear();

  const monthlyExpenses = expenses
    .filter(e => {
      const expDate = new Date(e.date);
      return expDate.getMonth() + 1 === thisMonth && expDate.getFullYear() === thisYear;
    })
    .reduce((acc, curr) => acc + curr.amount, 0);

  const budgetRemaining = currentBudget - monthlyExpenses;
  const budgetUsagePercent = currentBudget > 0 ? Math.min((monthlyExpenses / currentBudget) * 100, 100) : 0;
  const isBudgetExceeded = currentBudget === 0 ? monthlyExpenses > 0 : monthlyExpenses > currentBudget;

  // Recent Transactions (Limit to 5)
  const recentExpenses = expenses.slice(0, 5);

  // Quick Add Submission
  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!title || !amount || !date) {
      return toast.error("Please fill in all quick add fields.");
    }
    if (parseFloat(amount) <= 0) {
      return toast.error("Amount must be a positive number.");
    }

    setIsAdding(true);
    try {
      await addExpense({ title, amount, category, date });
      toast.success("Expense added successfully!");
      setTitle("");
      setAmount("");
      setDate(new Date().toISOString().split("T")[0]);
      setCategory("Food");
    } catch (err) {
      toast.error(err.message || "Failed to add expense.");
    } finally {
      setIsAdding(false);
    }
  };

  // Budget Adjust Submission
  const handleBudgetUpdate = async (e) => {
    e.preventDefault();
    setBudgetError("");

    const parsedBudget = parseFloat(newBudgetInput);
    if (newBudgetInput === "" || Number.isNaN(parsedBudget)) {
      setBudgetError("Budget cannot be empty.");
      return;
    }
    if (parsedBudget < 0) {
      setBudgetError("Budget cannot be negative.");
      return;
    }

    try {
      await updateMonthlyBudget(parsedBudget, thisMonth, thisYear);
      toast.success(currentBudget === 0 ? "Budget saved successfully." : "Budget updated successfully.");
      setIsBudgetModalOpen(false);
      setBudgetError("");
      console.log("[Budget] Saved to Firestore");
    } catch (err) {
      toast.error(err.message || "Failed to save budget.");
    }
  };

  // Category Wise Summary for Chart
  const categorySums = {
    Food: 0,
    Travel: 0,
    Books: 0,
    Shopping: 0,
    Entertainment: 0,
    Other: 0,
  };

  expenses.forEach((e) => {
    if (categorySums[e.category] !== undefined) {
      categorySums[e.category] += e.amount;
    } else {
      categorySums.Other += e.amount;
    }
  });

  const chartData = {
    labels: Object.keys(categorySums),
    datasets: [
      {
        data: Object.values(categorySums),
        backgroundColor: [
          "#7c3aed", // Food - Violet
          "#3b82f6", // Travel - Blue
          "#10b981", // Books - Green
          "#ec4899", // Shopping - Pink
          "#f59e0b", // Entertainment - Orange
          "#6b7280", // Other - Gray
        ],
        borderWidth: 2,
        borderColor: "rgba(255, 255, 255, 0.1)",
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: "var(--text-secondary)",
          font: {
            family: "var(--font-body)",
            size: 11,
          },
          padding: 15,
        },
      },
      tooltip: {
        callbacks: {
          label: (context) => formatCurrency(context.raw),
        },
      },
    },
  };

  // Empty state check
  const hasExpenses = expenses.length > 0;

  const getProgressColor = () => {
    if (budgetUsagePercent >= 100) return "var(--accent-red)";
    if (budgetUsagePercent >= 80) return "var(--accent-orange)";
    return "var(--accent-green)";
  };

  // Format Helper
  const formatMoney = formatCurrency;

  return (
    <div className="animate-fade-in">
      {accessDenied && (
        <div style={styles.accessDeniedBanner}>
          <strong>Access Denied:</strong> You do not have permission to view the Admin Dashboard.
        </div>
      )}
      {/* Welcome Banner */}
      <div style={styles.welcomeBanner}>
        <div>
          <h1 style={styles.welcomeTitle}>
            Hey, {currentUser?.displayName} <Sparkles size={20} color="var(--accent-orange)" style={{ display: "inline-block", verticalAlign: "middle" }} />
          </h1>
          <p style={styles.welcomeSubtitle}>Here's your finance summary for this month.</p>
        </div>
        
        {/* Quick Date Display */}
        <div className="glass-card" style={styles.dateBadge}>
          <Calendar size={18} color="var(--accent-purple)" />
          <span style={styles.dateBadgeText}>
            {today.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </span>
        </div>
      </div>

      {/* Backend Financial Tips Panel */}
      {tips.length > 0 && (
        <div className="glass-card animate-fade-in" style={styles.tipsPanel}>
          <div style={styles.tipsHeader}>
            <div style={styles.tipsTitleGroup}>
              <Sparkles size={16} color="var(--accent-purple)" />
              <span style={styles.tipsBadge}>{tips[activeTipIndex].category} Tip</span>
            </div>
            <button style={styles.nextTipBtn} onClick={handleNextTip}>
              Next Tip &rarr;
            </button>
          </div>
          <h4 style={styles.tipsTitle}>{tips[activeTipIndex].title}</h4>
          <p style={styles.tipsContent}>{tips[activeTipIndex].content}</p>
        </div>
      )}

      {/* Metrics Cards Grid */}
      <div className="dashboard-grid">
        {/* Total Expenses Card */}
        <div className="glass-card glass-card-hover" style={styles.metricCard}>
          <div style={styles.metricHeader}>
            <span style={styles.metricLabel}>Total Lifetime Expenses</span>
            <div style={{ ...styles.metricIconBg, background: "rgba(124, 58, 237, 0.15)" }}>
              <TrendingUp size={20} color="var(--accent-purple)" />
            </div>
          </div>
          <h2 style={styles.metricVal}>{formatMoney(totalExpenses)}</h2>
          <span style={styles.metricFooter}>Across all recorded terms</span>
        </div>

        {/* Monthly Expenses Card */}
        <div className="glass-card glass-card-hover" style={styles.metricCard}>
          <div style={styles.metricHeader}>
            <span style={styles.metricLabel}>Expenses This Month</span>
            <div style={{ ...styles.metricIconBg, background: "rgba(59, 130, 246, 0.15)" }}>
              <IndianRupee size={20} color="var(--accent-blue)" />
            </div>
          </div>
          <h2 style={styles.metricVal}>{formatMoney(monthlyExpenses)}</h2>
          <span style={styles.metricFooter}>
            Limit: <strong style={{ color: "var(--text-primary)" }}>{formatMoney(currentBudget)}</strong>
          </span>
        </div>

        {/* Budget Remaining Card */}
        <div className={`glass-card glass-card-hover`} style={{
          ...styles.metricCard,
          border: isBudgetExceeded ? "1.5px solid rgba(239, 68, 68, 0.4)" : "1px solid var(--glass-border)"
        }}>
          <div style={styles.metricHeader}>
            <span style={styles.metricLabel}>Budget Remaining</span>
            <div style={{ 
              ...styles.metricIconBg, 
              background: isBudgetExceeded ? "rgba(239, 68, 68, 0.15)" : "rgba(16, 185, 129, 0.15)" 
            }}>
              {isBudgetExceeded ? (
                <AlertTriangle size={20} color="var(--accent-red)" />
              ) : (
                <CheckCircle size={20} color="var(--accent-green)" />
              )}
            </div>
          </div>
          <h2 style={{
            ...styles.metricVal,
            color: isBudgetExceeded ? "var(--accent-red)" : "var(--accent-green)"
          }}>
            {formatMoney(budgetRemaining)}
          </h2>
          <span style={styles.metricFooter}>
            {isBudgetExceeded ? "Exceeded allowance limit!" : "Safe spending levels"}
          </span>
        </div>
      </div>

      {/* Budget usage progress tracker */}
      <div className="glass-card" style={styles.budgetProgressCard}>
        <div style={styles.budgetProgressHeader} className="dashboard-section-header">
          <div>
            <h3 style={styles.widgetTitle}>Allowance Usage Progress</h3>
            <p style={styles.widgetSub}>
              {isBudgetExceeded 
                ? "Warning: You have exceeded your allowance threshold!" 
                : `You have utilized ${budgetUsagePercent.toFixed(0)}% of your monthly budget`}
            </p>
          </div>
          
          {/* Adjust budget button */}
          <button 
            className="btn btn-outline" 
            style={{ padding: "8px 16px", fontSize: "0.85rem" }}
            onClick={() => {
              setNewBudgetInput(currentBudget.toString());
              setBudgetError("");
              setIsBudgetModalOpen(true);
              console.log("[Budget] Modal opened");
            }}
          >
            Adjust Budget
          </button>
        </div>
        <div style={styles.progressBarBg}>
          <div style={{
            ...styles.progressBarFill,
            width: `${budgetUsagePercent}%`,
            background: getProgressColor()
          }}></div>
        </div>
      </div>

      {/* Chart and Quick Add Section */}
      <div className="analytics-grid">
        
        {/* Category breakdown (Chart.js) */}
        <div className="glass-card" style={styles.chartWidget}>
          <h3 style={styles.widgetTitle}>Expense Categories</h3>
          <p style={styles.widgetSub}>Detailed breakdown of where your cash flows.</p>
          
          <div style={styles.chartContainer}>
            {hasExpenses && Object.values(categorySums).some(v => v > 0) ? (
              <Pie data={chartData} options={chartOptions} />
            ) : (
              <div style={styles.emptyStateChart}>
                <Clock size={40} color="var(--text-muted)" />
                <p style={{ marginTop: "12px", fontSize: "0.9rem" }}>No data to display. Log expenses to view breakdown.</p>
              </div>
            )}
          </div>
        </div>

        {/* Budget Modal */}
      {isBudgetModalOpen && (
        <div style={styles.modalOverlay} onClick={() => setIsBudgetModalOpen(false)}>
          <div style={styles.budgetModal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}> 
              <h2 style={styles.modalTitle}>Set Monthly Budget</h2>
              <button style={styles.closeBtn} onClick={() => setIsBudgetModalOpen(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleBudgetUpdate} style={styles.modalForm}>
              <div style={styles.formGroup}>
                <label style={styles.modalLabel}>Monthly Budget (₹)</label>
                <input
                  type="number"
                  className="glass-input"
                  placeholder="Enter monthly budget"
                  value={newBudgetInput}
                  onChange={(e) => setNewBudgetInput(e.target.value)}
                  style={{ padding: "12px 14px" }}
                />
                {budgetError && <span style={styles.inlineError}>{budgetError}</span>}
              </div>
              <div style={styles.modalBtnRow}>
                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setIsBudgetModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1.1 }}>
                  Save Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Add Expense Widget */}
        <div className="glass-card" style={styles.quickAddWidget}>
          <h3 style={styles.widgetTitle}>Quick Add</h3>
          <p style={styles.widgetSub}>Instantly record an expense log.</p>
          
          <form onSubmit={handleQuickAdd} style={styles.quickForm}>
            <div style={styles.quickFormGroup}>
              <input 
                type="text" 
                className="glass-input" 
                placeholder="Item name (e.g. Textbooks)" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            
            <div style={styles.quickFormRow} className="dashboard-form-row">
              <div style={{ flex: 1 }}>
                <input 
                  type="number" 
                  className="glass-input" 
                  placeholder="Amount" 
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
              
              <div style={{ flex: 1.2 }}>
                <select 
                  className="glass-input glass-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="Food">Food</option>
                  <option value="Travel">Travel</option>
                  <option value="Books">Books</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div style={styles.quickFormGroup}>
              <input 
                type="date" 
                className="glass-input" 
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: "100%" }}
              disabled={isAdding}
            >
              <Plus size={18} /> {isAdding ? "Adding..." : "Log Expense"}
            </button>
          </form>
        </div>

      </div>

      {/* Recent Transactions List */}
      <div className="glass-card">
        <div style={styles.tableHeader} className="dashboard-section-header">
          <div>
            <h3 style={styles.widgetTitle}>Recent Transactions</h3>
            <p style={styles.widgetSub}>Your latest expenses logged.</p>
          </div>
          <Link to="/expenses" className="btn btn-outline" style={{ padding: "8px 16px", fontSize: "0.85rem" }}>
            View History <ArrowRight size={16} />
          </Link>
        </div>

        {hasExpenses ? (
          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentExpenses.map((exp) => (
                  <tr key={exp.id}>
                    <td style={{ fontWeight: "600" }}>{exp.title}</td>
                    <td>
                      <span className={`badge badge-${exp.category.toLowerCase()}`}>
                        {exp.category}
                      </span>
                    </td>
                    <td>{new Date(exp.date).toLocaleDateString("en-US", { dateStyle: "medium" })}</td>
                    <td style={{ fontWeight: "700", color: "var(--text-primary)" }}>
                      {formatMoney(exp.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={styles.emptyState}>
            <Clock size={48} color="var(--text-muted)" />
            <h4 style={{ marginTop: "16px", fontSize: "1.1rem" }}>No Transactions Yet</h4>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "4px" }}>
              Start adding student expenses to view logs.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  accessDeniedBanner: {
    marginBottom: "24px",
    padding: "18px 22px",
    borderRadius: "18px",
    background: "rgba(248, 113, 113, 0.12)",
    border: "1px solid rgba(248, 113, 113, 0.2)",
    color: "var(--accent-red)",
    fontWeight: 700,
  },
  tipsPanel: {
    marginBottom: "24px",
    padding: "16px 24px",
    borderLeft: "4px solid var(--accent-purple)",
  },
  tipsHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "8px",
  },
  tipsTitleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  tipsBadge: {
    fontSize: "0.75rem",
    fontWeight: "700",
    color: "var(--accent-purple)",
    background: "rgba(124, 58, 237, 0.08)",
    padding: "4px 8px",
    borderRadius: "6px",
    textTransform: "uppercase",
  },
  nextTipBtn: {
    background: "transparent",
    border: "none",
    color: "var(--accent-purple)",
    cursor: "pointer",
    fontSize: "0.8rem",
    fontWeight: "700",
  },
  tipsTitle: {
    fontSize: "1.05rem",
    fontWeight: "700",
    color: "var(--text-primary)",
    marginBottom: "4px",
  },
  tipsContent: {
    fontSize: "0.85rem",
    color: "var(--text-secondary)",
    lineHeight: "1.5",
  },
  welcomeBanner: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "32px",
    flexWrap: "wrap",
    gap: "16px",
  },
  welcomeTitle: {
    fontSize: "2rem",
    fontWeight: "800",
    color: "var(--text-primary)",
    fontFamily: "var(--font-heading)",
  },
  welcomeSubtitle: {
    fontSize: "0.95rem",
    color: "var(--text-secondary)",
    marginTop: "4px",
  },
  dateBadge: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 16px",
    borderRadius: "12px",
    boxShadow: "none",
  },
  dateBadgeText: {
    fontSize: "0.85rem",
    fontWeight: "700",
    color: "var(--text-secondary)",
  },
  metricCard: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    position: "relative",
    overflow: "hidden",
  },
  metricHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metricLabel: {
    fontSize: "0.85rem",
    fontWeight: "600",
    color: "var(--text-secondary)",
  },
  metricIconBg: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  metricVal: {
    fontSize: "1.85rem",
    fontWeight: "800",
    color: "var(--text-primary)",
    fontFamily: "var(--font-heading)",
  },
  metricFooter: {
    fontSize: "0.75rem",
    color: "var(--text-muted)",
  },
  budgetProgressCard: {
    marginBottom: "32px",
  },
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0, 0, 0, 0.55)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
    padding: "24px",
  },
  budgetModal: {
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    backdropFilter: "blur(18px)",
    borderRadius: "28px",
    padding: "24px",
    width: "100%",
    maxWidth: "min(90vw, 450px)",
    boxShadow: "0 30px 80px rgba(0, 0, 0, 0.24)",
  },
  inlineError: {
    color: "#ff5648",
    fontSize: "0.82rem",
    marginTop: "8px",
    display: "block",
  },
  budgetProgressHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    flexWrap: "wrap",
    gap: "12px",
  },
  budgetForm: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  widgetTitle: {
    fontSize: "1.1rem",
    fontWeight: "700",
    color: "var(--text-primary)",
  },
  widgetSub: {
    fontSize: "0.8rem",
    color: "var(--text-muted)",
    marginTop: "2px",
  },
  progressBarBg: {
    width: "100%",
    height: "10px",
    background: "rgba(255,255,255,0.06)",
    borderRadius: "20px",
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: "20px",
    transition: "width var(--transition-speed) cubic-bezier(0.4, 0, 0.2, 1)",
  },
  chartWidget: {
    minHeight: "320px",
    height: "auto",
    display: "flex",
    flexDirection: "column",
  },
  chartContainer: {
    flex: 1,
    position: "relative",
    marginTop: "16px",
    minHeight: "220px",
  },
  emptyStateChart: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    color: "var(--text-muted)",
  },
  quickAddWidget: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    minHeight: "320px",
    height: "auto",
  },
  quickForm: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    marginTop: "20px",
  },
  quickFormGroup: {
    width: "100%",
  },
  quickFormRow: {
    display: "flex",
    gap: "12px",
  },
  tableHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "48px 24px",
    textAlign: "center",
  },
};

export default Dashboard;
