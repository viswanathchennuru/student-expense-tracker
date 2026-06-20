import { useState, useEffect } from "react";
import { useExpenses } from "../context/ExpenseContext";
import { 
  Plus, 
  Search, 
  ArrowUpDown, 
  Edit2, 
  Trash2, 
  X,
  Calendar,
  IndianRupee,
  Tag,
  FileText
} from "lucide-react";
import { formatCurrency } from "../utils/format";
import { toast } from "react-hot-toast";

const Expenses = () => {
  const { expenses, addExpense, updateExpense, deleteExpense } = useExpenses();

  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Search & Filter & Sort states
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortOption, setSortOption] = useState("date-desc"); // date-desc, date-asc, amount-desc, amount-asc

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);

  // Add Form states
  const [addTitle, setAddTitle] = useState("");
  const [addAmount, setAddAmount] = useState("");
  const [addCategory, setAddCategory] = useState("Food");
  const [addDate, setAddDate] = useState(new Date().toISOString().split("T")[0]);

  // Edit Form states
  const [editTitle, setEditTitle] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editCategory, setEditCategory] = useState("Food");
  const [editDate, setEditDate] = useState("");

  // CRUD Handlers
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!addTitle || !addAmount || !addDate) {
      return toast.error("Please fill in all fields.");
    }
    if (parseFloat(addAmount) <= 0) {
      return toast.error("Amount must be a positive number.");
    }

    try {
      await addExpense({
        title: addTitle,
        amount: addAmount,
        category: addCategory,
        date: addDate
      });
      toast.success("Expense logged!");
      setIsAddModalOpen(false);
      // Reset
      setAddTitle("");
      setAddAmount("");
      setAddCategory("Food");
      setAddDate(new Date().toISOString().split("T")[0]);
    } catch (err) {
      toast.error(err.message || "Failed to add expense.");
    }
  };

  const handleEditClick = (exp) => {
    setSelectedExpense(exp);
    setEditTitle(exp.title);
    setEditAmount(exp.amount.toString());
    setEditCategory(exp.category);
    setEditDate(exp.date);
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editTitle || !editAmount || !editDate) {
      return toast.error("Please fill in all fields.");
    }
    if (parseFloat(editAmount) <= 0) {
      return toast.error("Amount must be a positive number.");
    }

    try {
      await updateExpense(selectedExpense.id, {
        title: editTitle,
        amount: editAmount,
        category: editCategory,
        date: editDate
      });
      toast.success("Expense updated!");
      setIsEditModalOpen(false);
      setSelectedExpense(null);
    } catch (err) {
      toast.error(err.message || "Failed to update expense.");
    }
  };

  const handleDeleteClick = async (id) => {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      try {
        await deleteExpense(id);
        toast.success("Expense deleted.");
      } catch (err) {
        toast.error(err.message || "Failed to delete expense.");
      }
    }
  };

  // Filter & Sort Logic
  const filteredExpenses = expenses
    .filter((e) => {
      const matchesSearch = e.title.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === "All" || e.category === categoryFilter;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortOption === "date-desc") {
        return new Date(b.date) - new Date(a.date);
      } else if (sortOption === "date-asc") {
        return new Date(a.date) - new Date(b.date);
      } else if (sortOption === "amount-desc") {
        return b.amount - a.amount;
      } else if (sortOption === "amount-asc") {
        return a.amount - b.amount;
      }
      return 0;
    });

  // Helpers
  const formatMoney = formatCurrency;

  const headerRowStyle = isMobile ? {
    ...styles.headerRow,
    flexDirection: "column",
    alignItems: "stretch",
    gap: "12px",
  } : styles.headerRow;

  const addBtnStyle = isMobile ? {
    width: "100%",
  } : {
    width: "auto",
  };

  const filterGridStyle = isMobile ? {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    width: "100%",
  } : styles.filterGrid;

  return (
    <div className="animate-fade-in">
      
      {/* Top Header Row */}
      <div style={headerRowStyle}>
        <div>
          <h1 style={styles.pageTitle}>Transaction Log</h1>
          <p style={styles.pageSub}>Inspect, edit, filter and log your expenses.</p>
        </div>
        <button className="btn btn-primary" style={addBtnStyle} onClick={() => setIsAddModalOpen(true)}>
          <Plus size={18} /> Add Expense
        </button>
      </div>

      {/* Filter and Control Panel Card */}
      <div className="glass-card" style={styles.controlPanel}>
        <div style={filterGridStyle}>
          {/* Search bar */}
          <div style={styles.filterItem}>
            <label style={styles.filterLabel}>Search Term</label>
            <div style={styles.inputWrapper}>
              <Search size={16} style={styles.inputIcon} />
              <input 
                type="text" 
                className="glass-input" 
                placeholder="Search by description..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: "36px" }}
              />
            </div>
          </div>

          {/* Category Filter */}
          <div style={styles.filterItem}>
            <label style={styles.filterLabel}>Category</label>
            <div style={styles.inputWrapper}>
              <Tag size={16} style={styles.inputIcon} />
              <select 
                className="glass-input glass-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                style={{ paddingLeft: "36px" }}
              >
                <option value="All">All Categories</option>
                <option value="Food">Food</option>
                <option value="Travel">Travel</option>
                <option value="Books">Books</option>
                <option value="Shopping">Shopping</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Sorting Option */}
          <div style={styles.filterItem}>
            <label style={styles.filterLabel}>Order By</label>
            <div style={styles.inputWrapper}>
              <ArrowUpDown size={16} style={styles.inputIcon} />
              <select 
                className="glass-input glass-select"
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                style={{ paddingLeft: "36px" }}
              >
                <option value="date-desc">Date (Newest First)</option>
                <option value="date-asc">Date (Oldest First)</option>
                <option value="amount-desc">Amount (Highest First)</option>
                <option value="amount-asc">Amount (Lowest First)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Expenses Table View */}
      <div className="glass-card">
        {filteredExpenses.length > 0 ? (
          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.map((exp) => (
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
                    <td style={{ textAlign: "right" }}>
                      <div style={styles.actionGroup}>
                        <button 
                          style={styles.actionBtnEdit}
                          onClick={() => handleEditClick(exp)}
                          title="Edit log"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          style={styles.actionBtnDel}
                          onClick={() => handleDeleteClick(exp.id)}
                          title="Delete log"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={styles.emptyState}>
            <FileText size={56} color="var(--text-muted)" />
            <h4 style={{ marginTop: "16px", fontSize: "1.1rem" }}>No Records Found</h4>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "4px" }}>
              No expenses match your active filter inputs.
            </p>
          </div>
        )}
      </div>

      {/* ================= ADD EXPENSE MODAL ================= */}
      {isAddModalOpen && (
        <div className="modal-overlay" onClick={() => setIsAddModalOpen(false)}>
          <div className="glass-card modal-content" onClick={(e) => e.stopPropagation()} style={styles.modalCard}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Record Expense</h2>
              <button style={styles.closeBtn} onClick={() => setIsAddModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAddSubmit} style={styles.modalForm}>
              <div style={styles.formGroup}>
                <label style={styles.modalLabel}>Description / Item Name</label>
                <input 
                  type="text" 
                  className="glass-input" 
                  placeholder="e.g. Weekly Groceries"
                  value={addTitle}
                  onChange={(e) => setAddTitle(e.target.value)}
                  required
                />
              </div>

              <div style={styles.formRow}>
                <div style={{ flex: 1 }}>
                  <label style={styles.modalLabel}>Amount (₹)</label>
                  <div style={styles.modalInputWrapper}>
                    <IndianRupee size={16} style={styles.modalInputIcon} />
                    <input 
                      type="number" 
                      className="glass-input" 
                      placeholder="0.00"
                      step="0.01"
                      value={addAmount}
                      onChange={(e) => setAddAmount(e.target.value)}
                      style={{ paddingLeft: "36px" }}
                      required
                    />
                  </div>
                </div>

                <div style={{ flex: 1 }}>
                  <label style={styles.modalLabel}>Category</label>
                  <select 
                    className="glass-input glass-select"
                    value={addCategory}
                    onChange={(e) => setAddCategory(e.target.value)}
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

              <div style={styles.formGroup}>
                <label style={styles.modalLabel}>Date of Expense</label>
                <div style={styles.modalInputWrapper}>
                  <Calendar size={16} style={styles.modalInputIcon} />
                  <input 
                    type="date" 
                    className="glass-input" 
                    value={addDate}
                    onChange={(e) => setAddDate(e.target.value)}
                    style={{ paddingLeft: "36px" }}
                    required
                  />
                </div>
              </div>

              <div style={styles.modalBtnRow}>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  style={{ flex: 1 }}
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1.5 }}>
                  Save Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT EXPENSE MODAL ================= */}
      {isEditModalOpen && (
        <div className="modal-overlay" onClick={() => setIsEditModalOpen(false)}>
          <div className="glass-card modal-content" onClick={(e) => e.stopPropagation()} style={styles.modalCard}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Modify Expense</h2>
              <button style={styles.closeBtn} onClick={() => setIsEditModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleEditSubmit} style={styles.modalForm}>
              <div style={styles.formGroup}>
                <label style={styles.modalLabel}>Description / Item Name</label>
                <input 
                  type="text" 
                  className="glass-input" 
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                />
              </div>

              <div style={styles.formRow}>
                <div style={{ flex: 1 }}>
                  <label style={styles.modalLabel}>Amount (₹)</label>
                  <div style={styles.modalInputWrapper}>
                    <IndianRupee size={16} style={styles.modalInputIcon} />
                    <input 
                      type="number" 
                      className="glass-input" 
                      step="0.01"
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      style={{ paddingLeft: "36px" }}
                      required
                    />
                  </div>
                </div>

                <div style={{ flex: 1 }}>
                  <label style={styles.modalLabel}>Category</label>
                  <select 
                    className="glass-input glass-select"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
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

              <div style={styles.formGroup}>
                <label style={styles.modalLabel}>Date of Expense</label>
                <div style={styles.modalInputWrapper}>
                  <Calendar size={16} style={styles.modalInputIcon} />
                  <input 
                    type="date" 
                    className="glass-input" 
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    style={{ paddingLeft: "36px" }}
                    required
                  />
                </div>
              </div>

              <div style={styles.modalBtnRow}>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  style={{ flex: 1 }}
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1.5 }}>
                  Update Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

const styles = {
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "32px",
    flexWrap: "wrap",
    gap: "16px",
  },
  pageTitle: {
    fontSize: "2rem",
    fontWeight: "800",
    color: "var(--text-primary)",
    fontFamily: "var(--font-heading)",
  },
  pageSub: {
    fontSize: "0.95rem",
    color: "var(--text-secondary)",
    marginTop: "4px",
  },
  controlPanel: {
    marginBottom: "24px",
    padding: "20px",
  },
  filterGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "20px",
  },
  filterItem: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  filterLabel: {
    fontSize: "0.8rem",
    fontWeight: "700",
    color: "var(--text-secondary)",
    textTransform: "uppercase",
    letterSpacing: "0.03em",
  },
  inputWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  inputIcon: {
    position: "absolute",
    left: "12px",
    color: "var(--accent-purple)",
  },
  actionGroup: {
    display: "flex",
    gap: "8px",
    justifyContent: "flex-end",
  },
  actionBtnEdit: {
    background: "transparent",
    border: "1px solid var(--glass-border)",
    borderRadius: "8px",
    width: "32px",
    height: "32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "var(--accent-blue)",
    cursor: "pointer",
    transition: "all var(--transition-speed) ease",
  },
  actionBtnDel: {
    background: "transparent",
    border: "1px solid var(--glass-border)",
    borderRadius: "8px",
    width: "32px",
    height: "32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "var(--accent-red)",
    cursor: "pointer",
    transition: "all var(--transition-speed) ease",
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "60px 20px",
    textAlign: "center",
  },
  modalCard: {
    width: "100%",
    maxWidth: "100%",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid var(--glass-border)",
    paddingBottom: "16px",
    marginBottom: "20px",
  },
  modalTitle: {
    fontSize: "1.25rem",
    fontWeight: "700",
    color: "var(--text-primary)",
    fontFamily: "var(--font-heading)",
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    color: "var(--text-secondary)",
    cursor: "pointer",
  },
  modalForm: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  formRow: {
    display: "flex",
    gap: "16px",
  },
  modalLabel: {
    fontSize: "0.85rem",
    fontWeight: "600",
    color: "var(--text-secondary)",
  },
  modalInputWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  modalInputIcon: {
    position: "absolute",
    left: "12px",
    color: "var(--text-muted)",
  },
  modalBtnRow: {
    display: "flex",
    gap: "12px",
    marginTop: "12px",
  },
};

export default Expenses;
