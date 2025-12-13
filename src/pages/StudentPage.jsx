import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage } from '../utils/api';
import AllCoursesTab from '../components/student/AllCoursesTab';
import AvailableGroupsTab from '../components/student/AvailableGroupsTab';
import MyGroupsTab from '../components/student/MyGroupsTab';
import MyCertificatesTab from '../components/student/MyCertificatesTab';

function StudentPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('courses');

  useEffect(() => {
    const userData = storage.getUser();
    if (!userData || userData.role !== 'STUDENT') {
      navigate('/login');
      return;
    }
    if (!user) {
      setUser(userData);
    }
  }, [navigate, user]);

  const handleLogout = () => {
    storage.logout();
    navigate('/');
  };

  if (!user) {
    return <div className="flex items-center justify-center min-h-screen">Завантаження...</div>;
  }

  const tabs = [
    { id: 'courses', label: 'Всі курси', icon: '📚' },
    { id: 'available-groups', label: 'Доступні групи', icon: '👥' },
    { id: 'my-groups', label: 'Мої групи', icon: '🎓' },
    { id: 'certificates', label: 'Сертифікати', icon: '🏆' },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Панель студента</h1>
            <p className="text-sm text-gray-600">
              {user.firstName} {user.lastName} ({user.email})
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
          >
            Вийти
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-4 px-6 text-center border-b-2 font-medium text-sm transition ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          {activeTab === 'courses' && <AllCoursesTab />}
          {activeTab === 'available-groups' && <AvailableGroupsTab />}
          {activeTab === 'my-groups' && <MyGroupsTab />}
          {activeTab === 'certificates' && <MyCertificatesTab />}
        </div>
      </main>
    </div>
  );
}

export default StudentPage;

