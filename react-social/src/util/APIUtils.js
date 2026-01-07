import { API_BASE_URL, ACCESS_TOKEN } from '../constants';
const request = (options) => {
    const headers = new Headers({
        'Content-Type': 'application/json',
    });
    if (localStorage.getItem(ACCESS_TOKEN)) {
        headers.append('Authorization', 'Bearer ' + localStorage.getItem(ACCESS_TOKEN));
    }

    const defaults = { headers: headers };
    options = Object.assign({}, defaults, options);

    return fetch(options.url, options)
        .then(response =>
            response.json().then(json => {
                if (!response.ok) {
                    return Promise.reject(json);
                }
                return json;
            })
        );
};

export function getAllProducts(limit = 10, skip = 0) {
    return request({
        url: API_BASE_URL + `/api/products?limit=${limit}&skip=${skip}`,
        method: 'GET'
    });
}

export function createProduct(productData) {
    return request({
        url: API_BASE_URL + "/api/product",
        method: 'POST',
        body: JSON.stringify(productData)
    });
}

export function updateProduct(productId, productData) {
    return request({
        url: API_BASE_URL + "/api/product/" + productId,
        method: 'PUT',
        body: JSON.stringify(productData)
    });
}

export function getProductById(productId) {
    return request({
        url: API_BASE_URL + "/api/products/" + productId,
        method: 'GET'
    });
}

export function deleteProduct(productId) {
    return request({
        url: API_BASE_URL + "/api/product/" + productId,
        method: 'DELETE'
    });
}

export function getCurrentUser() {
    if(!localStorage.getItem(ACCESS_TOKEN)) {
        return Promise.reject("No access token set.");
    }

    return request({
        url: API_BASE_URL + "/user/me",
        method: 'GET'
    });
}

export function login(loginRequest) {
    return request({
        url: API_BASE_URL + "/auth/login",
        method: 'POST',
        body: JSON.stringify(loginRequest)
    });
}

export function signup(signupRequest) {
    return request({
        url: API_BASE_URL + "/auth/signup",
        method: 'POST',
        body: JSON.stringify(signupRequest)
    });
}