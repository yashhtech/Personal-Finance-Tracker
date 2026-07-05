import { useState } from 'react';
import { FinanceProvider } from './context/FinanceContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Transactions } from './pages/Transactions';
import { Budgets } from './pages/Budgets';
import { SavingsGoals } from './pages/SavingsGoals';
import { Analytics } from './pages/Analytics';
import { Reports } from './pages/Reports';
import { Accounts } from './pages/Accounts';
import { Settings } from './pages/Settings';
import { Profile } from './pages/Profile';

import { TransactionModal } from './components/TransactionModal';
import { BudgetModal } from './components/BudgetModal';
import { GoalModal } from './components/GoalModal';

import type { Transaction, Budget, SavingsGoal } from './types';

function MainApp() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Transaction Modal State
  const [showTxModal, setShowTxModal] = useState(false);
  const [txToEdit, setTxToEdit] = useState<Transaction | null>(null);

  // Budget Modal State
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [budgetToEdit, setBudgetToEdit] = useState<Budget | null>(null);

  // Savings Goal Modal State
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalToEdit, setGoalToEdit] = useState<SavingsGoal | null>(null);

  const handleEditTx = (tx: Transaction) => {
    setTxToEdit(tx);
    setShowTxModal(true);
  };

  const handleEditBudget = (b: Budget) => {
    setBudgetToEdit(b);
    setShowBudgetModal(true);
  };

  const handleEditGoal = (g: SavingsGoal) => {
    setGoalToEdit(g);
    setShowGoalModal(true);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            setActiveTab={setActiveTab} 
            onOpenAddTransaction={() => { setTxToEdit(null); setShowTxModal(true); }}
            onEditTransaction={handleEditTx}
          />
        );
      case 'transactions':
        return (
          <Transactions 
            onOpenAddTransaction={() => { setTxToEdit(null); setShowTxModal(true); }}
            onEditTransaction={handleEditTx}
          />
        );
      case 'budgets':
        return (
          <Budgets 
            onOpenAddBudget={() => { setBudgetToEdit(null); setShowBudgetModal(true); }}
            onEditBudget={handleEditBudget}
          />
        );
      case 'savings':
        return (
          <SavingsGoals 
            onOpenAddGoal={() => { setGoalToEdit(null); setShowGoalModal(true); }}
            onEditGoal={handleEditGoal}
          />
        );
      case 'analytics':
        return <Analytics />;
      case 'reports':
        return <Reports />;
      case 'accounts':
        return <Accounts />;
      case 'settings':
        return <Settings />;
      case 'profile':
        return <Profile />;
      default:
        return (
          <Dashboard 
            setActiveTab={setActiveTab} 
            onOpenAddTransaction={() => { setTxToEdit(null); setShowTxModal(true); }}
            onEditTransaction={handleEditTx}
          />
        );
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
      onOpenQuickAdd={() => { setTxToEdit(null); setShowTxModal(true); }}
    >
      {renderContent()}

      {/* Transaction Manager Dialog */}
      <TransactionModal 
        isOpen={showTxModal} 
        onClose={() => { setShowTxModal(false); setTxToEdit(null); }} 
        transactionToEdit={txToEdit}
      />

      {/* Budget Manager Dialog */}
      <BudgetModal 
        isOpen={showBudgetModal} 
        onClose={() => { setShowBudgetModal(false); setBudgetToEdit(null); }} 
        budgetToEdit={budgetToEdit}
      />

      {/* Goal Manager Dialog */}
      <GoalModal 
        isOpen={showGoalModal} 
        onClose={() => { setShowGoalModal(false); setGoalToEdit(null); }} 
        goalToEdit={goalToEdit}
      />
    </Layout>
  );
}

function App() {
  return (
    <FinanceProvider>
      <MainApp />
    </FinanceProvider>
  );
}

export default App;
