const API_BASE_URL = 'http://localhost:8080';

const getAuthHeaders = () => {
  const token = storage.getToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': token }),
  };
};

export const authAPI = {
  login: async (credentials) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });
    return response;
  },

  registerStudent: async (userData) => {
    const response = await fetch(`${API_BASE_URL}/auth/register/student`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    return response;
  },

  registerTeacher: async (userData) => {
    const response = await fetch(`${API_BASE_URL}/auth/register/teacher`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    return response;
  },
};

export const topicsAPI = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/topics`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  getById: async (id) => {
    const response = await fetch(`${API_BASE_URL}/topics/${id}`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  create: async (topicData) => {
    const response = await fetch(`${API_BASE_URL}/topics`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(topicData),
    });
    return response;
  },

  update: async (id, topicData) => {
    const response = await fetch(`${API_BASE_URL}/topics/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(topicData),
    });
    return response;
  },

  delete: async (id) => {
    const response = await fetch(`${API_BASE_URL}/topics/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return response;
  },

  getNotRelatedToCourse: async (courseId) => {
    const response = await fetch(`${API_BASE_URL}/topics/not-related-to-course/${courseId}`, {
      headers: getAuthHeaders(),
    });
    return response;
  },
};

export const coursesAPI = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/courses`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  getByName: async (name) => {
    const response = await fetch(`${API_BASE_URL}/courses/by-name/${encodeURIComponent(name)}`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  getGroups: async (name) => {
    const response = await fetch(`${API_BASE_URL}/courses/by-name/${encodeURIComponent(name)}/groups`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  create: async (courseData) => {
    const response = await fetch(`${API_BASE_URL}/courses`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(courseData),
    });
    return response;
  },

  update: async (name, courseData) => {
    const response = await fetch(`${API_BASE_URL}/courses/by-name/${encodeURIComponent(name)}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(courseData),
    });
    return response;
  },

  delete: async (name) => {
    const response = await fetch(`${API_BASE_URL}/courses/by-name/${encodeURIComponent(name)}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return response;
  },

  addTopic: async (courseName, topicName) => {
    const response = await fetch(`${API_BASE_URL}/courses/by-name/${encodeURIComponent(courseName)}/topics/add/${encodeURIComponent(topicName)}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
    return response;
  },

  removeTopic: async (courseName, topicName) => {
    const response = await fetch(`${API_BASE_URL}/courses/by-name/${encodeURIComponent(courseName)}/topics/delete/${encodeURIComponent(topicName)}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
    return response;
  },

  addTeacher: async (courseName, teacherId) => {
    const response = await fetch(`${API_BASE_URL}/courses/by-name/${encodeURIComponent(courseName)}/teachers/add/${encodeURIComponent(teacherId)}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
    return response;
  },

  removeTeacher: async (courseName, teacherId) => {
    const response = await fetch(`${API_BASE_URL}/courses/by-name/${encodeURIComponent(courseName)}/teachers/delete/${encodeURIComponent(teacherId)}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
    return response;
  },
};

export const teachersAPI = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/teachers`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  getById: async (id) => {
    const response = await fetch(`${API_BASE_URL}/teachers/${id}`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  getNotRelatedToCourse: async (courseId) => {
    const response = await fetch(`${API_BASE_URL}/teachers/not-related-to-course/${courseId}`, {
      headers: getAuthHeaders(),
    });
    return response;
  },
};

export const groupsAPI = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/groups`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  getAvailable: async () => {
    const response = await fetch(`${API_BASE_URL}/groups/available`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  getMyGroups: async () => {
    const response = await fetch(`${API_BASE_URL}/groups/teacher/my`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  getMyStudentGroups: async () => {
    const response = await fetch(`${API_BASE_URL}/groups/student/my`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  join: async (groupId) => {
    const response = await fetch(`${API_BASE_URL}/groups/${groupId}/join`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return response;
  },

  getTeachers: async (groupId) => {
    const response = await fetch(`${API_BASE_URL}/groups/${groupId}/teachers`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  getRating: async (groupId) => {
    const response = await fetch(`${API_BASE_URL}/groups/${groupId}/rating`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  create: async (groupData) => {
    const response = await fetch(`${API_BASE_URL}/groups`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(groupData),
    });
    return response;
  },

  finish: async (groupId) => {
    const response = await fetch(`${API_BASE_URL}/groups/${groupId}/finish`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
    return response;
  },
};

export const schedulesAPI = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/schedules`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  getByGroup: async (groupId) => {
    const response = await fetch(`${API_BASE_URL}/schedules/by-group/${groupId}`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  create: async (scheduleData) => {
    const response = await fetch(`${API_BASE_URL}/schedules`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(scheduleData),
    });
    return response;
  },
};

export const homeworksAPI = {
  getByGroup: async (groupId) => {
    const response = await fetch(`${API_BASE_URL}/homeworks/by-group/${groupId}`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  create: async (homeworkData) => {
    const response = await fetch(`${API_BASE_URL}/homeworks`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(homeworkData),
    });
    return response;
  },

  update: async (homeworkId, homeworkData) => {
    const response = await fetch(`${API_BASE_URL}/homeworks/${homeworkId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(homeworkData),
    });
    return response;
  },

  delete: async (homeworkId) => {
    const response = await fetch(`${API_BASE_URL}/homeworks/${homeworkId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return response;
  },
};

export const lessonsAPI = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/lessons`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  getByName: async (name) => {
    const response = await fetch(`${API_BASE_URL}/lessons/by-name/${encodeURIComponent(name)}`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  create: async (lessonData) => {
    const response = await fetch(`${API_BASE_URL}/lessons`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(lessonData),
    });
    return response;
  },

  update: async (lessonName, lessonData) => {
    const response = await fetch(`${API_BASE_URL}/lessons/by-name/${encodeURIComponent(lessonName)}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(lessonData),
    });
    return response;
  },
};

export const homeworkSolutionsAPI = {
  getByHomework: async (homeworkId) => {
    const response = await fetch(`${API_BASE_URL}/homework-solutions/by-homework/${homeworkId}`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  getMyByHomework: async (homeworkId) => {
    const response = await fetch(`${API_BASE_URL}/homework-solutions/by-homework/${homeworkId}/my`, {
      headers: getAuthHeaders(),
    });
    return response;
  },

  submit: async (solutionData) => {
    const response = await fetch(`${API_BASE_URL}/homework-solutions`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(solutionData),
    });
    return response;
  },

  evaluate: async (solutionId, evaluationData) => {
    const response = await fetch(`${API_BASE_URL}/homework-solutions/${solutionId}/evaluate`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(evaluationData),
    });
    return response;
  },
};

export const studentsAPI = {
  getById: async (id) => {
    const response = await fetch(`${API_BASE_URL}/students/${id}`, {
      headers: getAuthHeaders(),
    });
    return response;
  },
};

export const certificatesAPI = {
  getMyCertificates: async () => {
    const response = await fetch(`${API_BASE_URL}/certificates/student/my`, {
      headers: getAuthHeaders(),
    });
    return response;
  },
};

export const storage = {
  setUser: (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', userData.token);
  },

  getUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  getToken: () => {
    return localStorage.getItem('token');
  },

  clearAuth: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  },

  logout: () => {
    storage.clearAuth();
  },
};

