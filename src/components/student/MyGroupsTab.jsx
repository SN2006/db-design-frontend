import { useState, useEffect } from 'react';
import { groupsAPI } from '../../utils/api';
import GroupDetailsModal from './GroupDetailsModal';

function MyGroupsTab() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState(null);

  useEffect(() => {
    loadMyGroups();
  }, []);

  const loadMyGroups = async () => {
    try {
      setLoading(true);
      const response = await groupsAPI.getMyStudentGroups();
      if (response.ok) {
        const data = await response.json();
        setGroups(data);
      } else {
        alert('Помилка завантаження моїх груп');
      }
    } catch (error) {
      console.error('Error loading my groups:', error);
      alert('Помилка завантаження моїх груп');
    } finally {
      setLoading(false);
    }
  };

  const getLevelBadgeColor = (level) => {
    switch (level) {
      case 'ПОЧАТКОВИЙ':
        return 'bg-green-100 text-green-800';
      case 'ПРОСУНУТИЙ':
        return 'bg-blue-100 text-blue-800';
      case 'ПРОФЕСІЙНИЙ':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const parseDuration = (duration) => {
    if (!duration) return duration;

    const parts = duration.split(' ');
    let result = [];

    for (let i = 0; i < parts.length; i += 2) {
      const value = parts[i];
      const unit = parts[i + 1];

      if (unit?.includes('year')) {
        result.push(`${value} ${value === '1' ? 'рік' : 'роки'}`);
      } else if (unit?.includes('mon')) {
        result.push(`${value} ${value === '1' ? 'місяць' : 'місяці'}`);
      } else if (unit?.includes('day')) {
        result.push(`${value} ${value === '1' ? 'день' : 'дні'}`);
      }
    }

    return result.join(' ');
  };

  if (loading) {
    return <div className="text-center py-8">Завантаження моїх груп...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Мої групи</h2>

      {groups.length === 0 ? (
        <p className="text-gray-500 text-center py-8">Ви ще не записані на жодну групу</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((group) => (
            <div
              key={group.id}
              className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow bg-gradient-to-br from-white to-gray-50 cursor-pointer"
              onClick={() => setSelectedGroup(group.id)}
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-xl font-semibold text-gray-900 flex-1">
                  {group.course.name}
                </h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLevelBadgeColor(group.course.level)}`}>
                  {group.course.level}
                </span>
              </div>

              <p className="text-gray-600 mb-4 line-clamp-2">
                {group.course.description}
              </p>

              <div className="space-y-2 text-sm text-gray-600 mb-4">
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Початок: {new Date(group.startDate).toLocaleDateString('uk-UA')}
                </div>
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Тривалість: {parseDuration(group.course.duration)}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  group.isFinished
                    ? 'bg-green-100 text-green-800'
                    : 'bg-blue-100 text-blue-800'
                }`}>
                  {group.isFinished ? '✓ Завершено' : '◷ Активна'}
                </span>
                <span className="text-xs text-gray-500">Група #{group.id}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedGroup && (
        <GroupDetailsModal
          groupId={selectedGroup}
          onClose={() => setSelectedGroup(null)}
        />
      )}
    </div>
  );
}

export default MyGroupsTab;

