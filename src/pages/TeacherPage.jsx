import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage } from '../utils/api';

function TeacherPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = storage.getUser();
    if (!userData || userData.role !== 'TEACHER') {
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

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Панель викладача</h1>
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
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Вітаємо, {user.firstName}!
          </h2>
          <p className="text-gray-600">
            Функціонал викладача буде реалізований пізніше.
          </p>
        </div>
      </main>
    </div>
  );
}

export default TeacherPage;

