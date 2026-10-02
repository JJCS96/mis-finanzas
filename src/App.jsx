import { useEffect, useRef, useState } from 'react'
import { onAuthChange, signOutUser } from './firebase'
import { CATEGORIES, useExpenses } from './hooks/useExpenses'
import { INCOME_CATEGORIES, useIncomes } from './hooks/useIncomes'
import { useCategories } from './hooks/useCategories'
import { useBudget } from './hooks/useBudget'
import { useTheme } from './hooks/useTheme'
import { useRecurring } from './hooks/useRecurring'
import { useToday } from './hooks/useToday'
import { groupByDate, monthKey, totalOf } from './utils/dates'
import { pendingRecurringMonths } from './utils/recurring'
import pkg from '../package.json'
import LoginScreen from './components/LoginScreen'
import BalanceCard from './components/BalanceCard'
import CategoryGrid from './components/CategoryGrid'
import ExpenseModal from './components/ExpenseModal'
import DailyMovements from './components/DailyMovements'
import HistoryAccordion from './components/HistoryAccordion'
import BudgetModal from './components/BudgetModal'
import BudgetSummary from './components/BudgetSummary'
import CategoryEditorModal from './components/CategoryEditorModal'
import SignOutModal from './components/SignOutModal'
import AnalyticsPanel from './components/AnalyticsPanel'
import RecurringModal from './components/RecurringModal'
import HistoryFilters, { EMPTY_FILTERS } from './components/HistoryFilters'
import Toast from './components/Toast'
import {
  ReceiptIcon,
  SignOutIcon,
  SunIcon,
  MoonIcon,
  FilterIcon,
  ChartIcon,
  HomeIcon,
  PlusIcon,
  RepeatIcon,
} from './components/icons'

const APP_VERSION = pkg.version

export default function App() {
  const [auth, setAuth] = useState({ ready: false, user: null })
  const [modal, setModal] = useState(null)
  const [budgetOpen, setBudgetOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [toast, setToast] = useState(null)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filters, setFilterValues] = useState(EMPTY_FILTERS)
  const [undo, setUndo] = useState(null)
  const [signOutOpen, setSignOutOpen] = useState(false)
  const [analyticsOpen, setAnalyticsOpen] = useState(false)
  const [recurringOpen, setRecurringOpen] = useState(false)
  const [newMovementType, setNewMovementType] = useState(null)
  const undoTimer = useRef(null)
  // Recurrentes con una generación en curso, para no lanzar dos transacciones a la vez
  const recurringInFlight = useRef(new Set())
  const today = useToday()

  useEffect(() => onAuthChange((user) => setAuth({ ready: true, user })), [])

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 1600)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => () => clearTimeout(undoTimer.current), [])

  const showToast = (type, message) => setToast({ type, message })

  const { expenses, error, addExpense, removeExpense, restoreExpense } = useExpenses(auth.user?.uid)
  const {
    incomes,
    error: incomeError,
    addIncome,
    removeIncome,
    restoreIncome,
  } = useIncomes(auth.user?.uid)
  const {
    categories,
    addCategoryWithItem,
    editCategory,
    deleteCategory,
  } = useCategories(auth.user?.uid)
  const {
    categories: incomeCategories,
    addCategoryWithItem: addIncomeCategoryWithItem,
    editCategory: editIncomeCategory,
    deleteCategory: deleteIncomeCategory,
  } = useCategories(auth.user?.uid, 'incomes')
  const { budget, saveBudget } = useBudget(auth.user?.uid)
  const { theme, toggle } = useTheme()
  const { recurring, addRecurring, editRecurring, removeRecurring, generateRecurring } = useRecurring(
    auth.user?.uid,
  )

  const movements = [
    ...(expenses || []).map((e) => ({ ...e, type: 'expense' })),
    ...(incomes || []).map((i) => ({ ...i, type: 'income' })),
  ].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))

  // Genera los movimientos recurrentes pendientes. Se vuelve a evaluar cuando cambian los
  // recurrentes o el día, así un cobro del día 15 aparece aunque la app esté abierta desde el 14.
  useEffect(() => {
    if (!auth.user?.uid || recurring === null) return
    recurring.forEach((r) => {
      const pending = pendingRecurringMonths(r, today)
      if (pending.length === 0 || recurringInFlight.current.has(r.id)) return
      recurringInFlight.current.add(r.id)
      generateRecurring(r, pending)
        .catch((err) => console.error('Fallo al generar recurrente:', err))
        .finally(() => recurringInFlight.current.delete(r.id))
    })
  }, [auth.user?.uid, recurring, today, generateRecurring])

  if (!auth.ready) {
    return (
      <div className="splash">
        <div className="splash-receipt">
          <ReceiptIcon size={40} />
        </div>
      </div>
    )
  }

  if (!auth.user) {
    return <LoginScreen />
  }

  const user = auth.user
  const mKey = monthKey(today)

  const groups = groupByDate(expenses || [])
  const todayTotal = totalOf(groups[today] || [])
  const monthExpenses = (expenses || []).filter((e) => (e.date || '').startsWith(mKey))
  const monthTotal = totalOf(monthExpenses)
  const spentByCategory = {}
  for (const e of monthExpenses) {
    spentByCategory[e.category] = (spentByCategory[e.category] || 0) + (Number(e.amount) || 0)
  }
  const pastGroups = { ...groups }
  delete pastGroups[today]

  const incomeGroups = groupByDate(incomes || [])
  const todayIncomeTotal = totalOf(incomeGroups[today] || [])
  const monthIncomes = (incomes || []).filter((i) => (i.date || '').startsWith(mKey))
  const monthIncomeTotal = totalOf(monthIncomes)
  const incomePastGroups = { ...incomeGroups }
  delete incomePastGroups[today]

  const todayMovements = movements.filter((m) => m.date === today)

  const appError = error || incomeError
  const hasFilters = Object.values(filters).some((v) => v !== '')
  const filtering = filtersOpen || hasFilters
  const hideMain = analyticsOpen || filtering
  const focused = analyticsOpen || filtering
  const handleClearFilters = () => setFilterValues(EMPTY_FILTERS)

  const toggleAnalytics = () => {
    setAnalyticsOpen((o) => {
      const next = !o
      if (next) {
        setFiltersOpen(false)
        setFilterValues(EMPTY_FILTERS)
      }
      return next
    })
  }

  const toggleFilters = () => {
    setAnalyticsOpen(false)
    setFiltersOpen((o) => !o)
  }

  const handleHome = () => {
    setFiltersOpen(false)
    setFilterValues(EMPTY_FILTERS)
    setAnalyticsOpen(false)
  }

  const offerUndo = (kind, id, data) => {
    clearTimeout(undoTimer.current)
    setUndo({ kind, id, data })
    undoTimer.current = setTimeout(() => setUndo(null), 4500)
  }

  const handleDeleteMovement = async (id, type) => {
    const isExpense = type === 'expense'
    const item = isExpense
      ? (expenses || []).find((e) => e.id === id)
      : (incomes || []).find((i) => i.id === id)
    try {
      if (isExpense) {
        await removeExpense(id)
      } else {
        await removeIncome(id)
      }
      if (item) {
        const data = { ...item }
        delete data.id
        offerUndo(isExpense ? 'expense' : 'income', id, data)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleUndo = async () => {
    if (!undo) return
    clearTimeout(undoTimer.current)
    try {
      if (undo.kind === 'expense') {
        await restoreExpense(undo.id, undo.data)
      } else {
        await restoreIncome(undo.id, undo.data)
      }
      setUndo(null)
      showToast('success', 'Restaurado ✓')
    } catch (err) {
      console.error(err)
      setUndo(null)
    }
  }

  const handleConfirmSignOut = async () => {
    try {
      await signOutUser()
    } catch (err) {
      console.error(err)
    }
    setSignOutOpen(false)
  }

  const handleSaveBudget = async (data) => {
    try {
      await saveBudget(data)
      setBudgetOpen(false)
      showToast('success', 'Presupuesto guardado ✓')
    } catch (err) {
      console.error(err)
      throw err
    }
  }

  const handleEditCategory = async (newName, newIcon) => {
    const { category: cat, kind } = editingCategory
    if (!cat) return
    if (kind === 'ingresos') {
      const ids = (incomes || []).filter((i) => i.category === cat.name).map((i) => i.id)
      await editIncomeCategory(cat.id, cat.name, { name: newName, icon: newIcon }, ids)
      return
    }
    const ids = (expenses || []).filter((e) => e.category === cat.name).map((e) => e.id)
    await editCategory(cat.id, cat.name, { name: newName, icon: newIcon }, ids)
    if (budget?.mode === 'category' && budget.categories?.[cat.name] != null) {
      const newCats = { ...budget.categories }
      newCats[newName] = newCats[cat.name]
      delete newCats[cat.name]
      await saveBudget({ ...budget, categories: newCats })
    }
  }

  const handleDeleteCategory = async () => {
    const { category: cat, kind } = editingCategory
    if (!cat) return
    if (kind === 'ingresos') {
      await deleteIncomeCategory(cat.id)
    } else {
      await deleteCategory(cat.id)
    }
  }

  const openMovementModal = (category) => {
    setModal({ category, kind: newMovementType })
    setNewMovementType(null)
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-brand">
          <ReceiptIcon size={22} />
          <span>MIS FINANZAS</span>
        </div>
        <div className="app-user">
          <button
            className={`btn-icon filter-toggle${filtersOpen ? ' active' : ''}${hasFilters ? ' has-filters' : ''}`}
            onClick={toggleFilters}
            aria-label="Filtrar historial"
            aria-expanded={filtersOpen}
          >
            <FilterIcon size={18} />
          </button>
          <button
            className={`btn-icon filter-toggle${analyticsOpen ? ' active' : ''}`}
            onClick={toggleAnalytics}
            aria-label="Análisis de gastos"
            aria-expanded={analyticsOpen}
          >
            <ChartIcon size={18} />
          </button>
          <button
            className="btn-icon theme-toggle"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          >
            {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
          </button>
          {focused && (
            <button className="btn-icon home-toggle" onClick={handleHome} aria-label="Volver al inicio">
              <HomeIcon size={18} />
            </button>
          )}
          {user.photoURL ? (
            <img className="avatar" src={user.photoURL} alt="" referrerPolicy="no-referrer" />
          ) : (
            <span className="avatar avatar-fallback">{(user.displayName || 'U')[0]}</span>
          )}
          <button className="btn-icon" onClick={() => setSignOutOpen(true)} aria-label="Cerrar sesión">
            <SignOutIcon size={18} />
          </button>
          <button
            className="btn-icon"
            onClick={() => setRecurringOpen(true)}
            aria-label="Movimientos recurrentes"
            title="Movimientos recurrentes"
          >
            <RepeatIcon size={18} />
          </button>
        </div>
      </header>

      <div className="new-movement">
        <button className="btn-large" onClick={() => setNewMovementType('choose')}>
          + Nuevo movimiento
        </button>
      </div>

      {newMovementType && (
        <div className="flow-panel">
          <button
            type="button"
            className="flow-close"
            onClick={() => setNewMovementType(null)}
            aria-label="Cerrar"
          >
            ✕
          </button>
          {newMovementType === 'choose' ? (
            <>
              <div className="modal-head">
                <span className="cat-icon">
                  <PlusIcon size={20} />
                </span>
                <span className="modal-title">NUEVO MOVIMIENTO</span>
              </div>
              <div className="flow-choices">
                <button
                  className="flow-btn flow-btn-gasto"
                  onClick={() => setNewMovementType('gasto')}
                >
                  Gasto
                </button>
                <button
                  className="flow-btn flow-btn-ingreso"
                  onClick={() => setNewMovementType('ingreso')}
                >
                  Ingreso
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="modal-head">
                <span className="cat-icon">
                  <ReceiptIcon size={20} />
                </span>
                <span className="modal-title">
                  {newMovementType === 'gasto' ? 'NUEVO GASTO' : 'NUEVO INGRESO'}
                </span>
              </div>
              <CategoryGrid
                fixedCategories={newMovementType === 'gasto' ? CATEGORIES : INCOME_CATEGORIES}
                customCategories={newMovementType === 'gasto' ? categories : incomeCategories}
                onSelect={openMovementModal}
                onCustom={() => openMovementModal('__custom__')}
                onEdit={(c) => {
                  setNewMovementType(null)
                  setEditingCategory({
                    category: c,
                    kind: newMovementType === 'gasto' ? 'gastos' : 'ingresos',
                  })
                }}
              />
              <button
                className="btn btn-cancel flow-back"
                onClick={() => setNewMovementType('choose')}
              >
                Volver
              </button>
            </>
          )}
        </div>
      )}

      {filtersOpen && (
        <div className="filter-panel">
          <HistoryFilters
            filters={filters}
            onChange={setFilterValues}
            onClear={handleClearFilters}
            hasFilters={hasFilters}
            customCategories={categories}
            fixedCategories={CATEGORIES}
            incomeCustom={incomeCategories}
            incomeFixed={INCOME_CATEGORIES}
            onClose={() => setFiltersOpen(false)}
          />
        </div>
      )}

      {analyticsOpen && (
        <AnalyticsPanel
          expenses={expenses || []}
          customCategories={categories}
          onClose={() => setAnalyticsOpen(false)}
        />
      )}

      {appError && (
        <div className="app-error">
          <p>{appError?.message || appError}</p>
        </div>
      )}

      <main className="app-main">
        {!hideMain && <BalanceCard monthIncomes={monthIncomeTotal} monthExpenses={monthTotal} />}

        {!hideMain && (
          <BudgetSummary
            monthTotal={monthTotal}
            spentByCategory={spentByCategory}
            budget={budget}
            customCategories={categories}
            onConfig={() => setBudgetOpen(true)}
          />
        )}

        {!hideMain && (
          <DailyMovements
            movements={todayMovements}
            onDelete={handleDeleteMovement}
            customExpenseCategories={categories}
            customIncomeCategories={incomeCategories}
          />
        )}

        <HistoryAccordion
          movements={movements}
          onDelete={handleDeleteMovement}
          customCategories={categories}
          fixedCategories={CATEGORIES}
          filters={filters}
          forceOpen={filtering}
        />
      </main>

      {modal && (
        <ExpenseModal
          category={modal.category}
          itemKind={modal.kind}
          customCategories={modal.kind === 'gasto' ? categories : incomeCategories}
          fixedCategories={modal.kind === 'gasto' ? CATEGORIES : INCOME_CATEGORIES}
          onClose={() => setModal(null)}
          onToast={showToast}
          addItem={modal.kind === 'gasto' ? addExpense : addIncome}
          addCategoryWithItem={
            modal.kind === 'gasto' ? addCategoryWithItem : addIncomeCategoryWithItem
          }
          onRecurring={addRecurring}
        />
      )}

      {recurringOpen && (
        <RecurringModal
          items={recurring || []}
          expenseCustom={categories}
          incomeCustom={incomeCategories}
          onClose={() => setRecurringOpen(false)}
          onEdit={editRecurring}
          onDelete={removeRecurring}
        />
      )}

      {budgetOpen && (
        <BudgetModal
          budget={budget}
          customCategories={categories}
          onClose={() => setBudgetOpen(false)}
          onSave={handleSaveBudget}
        />
      )}

      {editingCategory && (
        <CategoryEditorModal
          category={editingCategory.category}
          customCategories={editingCategory.kind === 'ingresos' ? incomeCategories : categories}
          fixedCategories={editingCategory.kind === 'ingresos' ? INCOME_CATEGORIES : CATEGORIES}
          expenseCount={
            ((editingCategory.kind === 'ingresos' ? incomes : expenses) || [])
              .filter((i) => i.category === editingCategory.category.name).length
          }
          itemLabel={editingCategory.kind === 'ingresos' ? 'ingreso' : 'gasto'}
          onClose={() => setEditingCategory(null)}
          onSave={async (newName, newIcon) => {
            await handleEditCategory(newName, newIcon)
            setEditingCategory(null)
            showToast('success', 'Categoría actualizada ✓')
          }}
          onDelete={async () => {
            await handleDeleteCategory()
            setEditingCategory(null)
            showToast('success', 'Categoría eliminada ✓')
          }}
        />
      )}

      {toast && <Toast type={toast.type} message={toast.message} />}

      {undo && (
        <div className="undo-bar" role="status">
          <span className="undo-msg">Eliminado</span>
          <button className="undo-btn" onClick={handleUndo}>
            Deshacer
          </button>
        </div>
      )}

      {signOutOpen && <SignOutModal onClose={() => setSignOutOpen(false)} onConfirm={handleConfirmSignOut} />}
    </div>
  )
}
