// Stockage simulé pour les tests (AsyncStorage n'existe que sur le téléphone).
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
