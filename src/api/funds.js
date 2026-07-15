import request from '@/utils/request'

export const getCategoriesApi = () => {
    return request.get('/funds/categories')
}

export const getProjectBudgetApi = (projectId) => {
    return request.get(`/funds/projectBudget/${projectId}`)
}

export const saveProjectBudgetApi = (projectId, budgets) => {
    return request.post(`/funds/projectBudget/${projectId}`, budgets)
}

export const getBudgetOverviewApi = () => {
    return request.get('/funds/budgetOverview')
}
