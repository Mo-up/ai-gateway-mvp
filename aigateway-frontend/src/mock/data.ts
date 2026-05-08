// Mock API responses matching backend contract
export const mockLoginResponse = {
  code: 0,
  message: 'success',
  data: {
    accessToken: 'eyJ.mock.jwt.token',
    refreshToken: 'eyJ.mock.refresh.token',
    expiresIn: 3600,
    user: { id: 1, email: 'test@example.com', role: 'USER' },
  },
}

export const mockDashboard = {
  code: 0,
  data: {
    balance: 100.5,
    todayRequests: 1420,
    todayCost: 1.234,
    monthCost: 45.678,
    email: 'test@example.com',
  },
}

export const mockApiKeys = {
  code: 0,
  data: [
    { id: 1, prefix: 'sk-aigateway', name: 'Default Key', status: 'ACTIVE', lastUsedAt: '2026-05-08T10:30:00', createdAt: '2026-05-01T00:00:00' },
    { id: 2, prefix: 'sk-aigateway', name: 'Production Key', status: 'ACTIVE', lastUsedAt: '2026-05-08T12:00:00', createdAt: '2026-05-03T00:00:00' },
  ],
}

export const mockUsage = {
  code: 0,
  data: {
    list: Array.from({ length: 20 }, (_, i) => ({
      id: i + 1,
      modelName: ['gpt-4', 'gpt-3.5-turbo', 'gpt-4-turbo'][i % 3],
      promptTokens: Math.floor(Math.random() * 500) + 100,
      completionTokens: Math.floor(Math.random() * 300) + 50,
      totalTokens: 0,
      cost: (Math.random() * 0.05).toFixed(10),
      status: 'SUCCESS',
      createdAt: new Date(Date.now() - i * 3600000).toISOString(),
    })),
    page: 0,
    pageSize: 20,
    total: 156,
  },
}

export const mockBilling = {
  code: 0,
  data: {
    balance: 100.5,
    ledger: Array.from({ length: 10 }, (_, i) => ({
      id: i + 1,
      amount: (-Math.random() * 0.01).toFixed(6),
      type: 'CONSUME',
      description: 'API 调用费用',
      balanceBefore: (100.5 + i * 0.01).toFixed(6),
      balanceAfter: (100.5 + (i - 1) * 0.01).toFixed(6),
      createdAt: new Date(Date.now() - i * 7200000).toISOString(),
    })),
  },
}

export const mockModels = {
  code: 0,
  data: [
    { id: 1, modelName: 'gpt-3.5-turbo', pricePerInputToken: 0.001, pricePerOutputToken: 0.002 },
    { id: 2, modelName: 'gpt-4', pricePerInputToken: 0.03, pricePerOutputToken: 0.06 },
    { id: 3, modelName: 'gpt-4-turbo', pricePerInputToken: 0.01, pricePerOutputToken: 0.03 },
  ],
}

export const mockAdminDashboard = {
  code: 0,
  data: {
    todayRevenue: 1234.56,
    totalUsers: 892,
    totalRequests: 45678,
    totalTokens: 12345678,
    topUsers: [
      { email: 'user1@example.com', requests: 1234, cost: 56.78 },
      { email: 'user2@example.com', requests: 987, cost: 34.56 },
    ],
    topModels: [
      { modelName: 'gpt-4', requests: 2345, cost: 123.45 },
      { modelName: 'gpt-3.5-turbo', requests: 4567, cost: 45.67 },
    ],
    revenueTrend: Array.from({ length: 30 }, (_, i) => ({
      date: new Date(Date.now() - (29 - i) * 86400000).toISOString().slice(0, 10),
      revenue: Math.floor(Math.random() * 100) + 20,
    })),
  },
}

export const mockAdminUsers = {
  code: 0,
  data: {
    list: Array.from({ length: 15 }, (_, i) => ({
      id: i + 1,
      email: `user${i + 1}@example.com`,
      nickname: `User ${i + 1}`,
      balance: (Math.random() * 100).toFixed(6),
      status: i % 5 === 0 ? 'DISABLED' : 'ACTIVE',
      createdAt: new Date(Date.now() - i * 86400000).toISOString(),
    })),
    page: 0,
    pageSize: 20,
    total: 892,
  },
}

export const mockRiskEvents = {
  code: 0,
  data: {
    list: [
      { id: 1, userId: 5, eventType: 'LOGIN_BRUTE_FORCE', severity: 'HIGH', description: 'Account locked after 5 failed attempts', ipAddress: '192.168.1.100', createdAt: new Date().toISOString() },
      { id: 2, userId: 12, eventType: 'HIGH_FREQUENCY', severity: 'WARNING', description: 'User made 150 calls in last minute', ipAddress: '10.0.0.55', createdAt: new Date(Date.now() - 600000).toISOString() },
      { id: 3, userId: 8, eventType: 'INSUFFICIENT_BALANCE', severity: 'WARNING', description: 'Balance too low for request', ipAddress: '172.16.0.1', createdAt: new Date(Date.now() - 1800000).toISOString() },
    ],
    page: 0,
    pageSize: 20,
    total: 45,
  },
}
