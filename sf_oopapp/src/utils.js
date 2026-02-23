export const getFromStorage = function (key) {
  return JSON.parse(localStorage.getItem(key) || "[]");
};

export const addToStorage = function (obj, key) {
  const storageData = getFromStorage(key);
  storageData.push(obj);
  localStorage.setItem(key, JSON.stringify(storageData));
};

export const updateStorage = function (data, key) {
  localStorage.setItem(key, JSON.stringify(data));
};

export const generateTestUser = function (User) {
  const testUser = new User("test", "qwerty123");
  User.save(testUser);
};

export const generateAdmin = function (Admin) {
  const admin = new Admin("admin", "12345");
  Admin.save(admin);
};
