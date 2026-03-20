import Dashboard from '../components/Dashboard';
import KanbanBoard from '../components/KanbanBoard';
import DailyProgressWidget from '../components/DailyProgressWidget';

const DashboardPage = () => {
    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <DailyProgressWidget />
            <Dashboard />
            <div className="mt-8">
                <KanbanBoard />
            </div>
        </div>
    );
};

export default DashboardPage;
