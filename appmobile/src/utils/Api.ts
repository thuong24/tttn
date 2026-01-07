import { API_URL } from '@app/api/apiService';
import { ACCESS_TOKEN } from '../constants';
import AsyncStorage from "@react-native-async-storage/async-storage";

interface FormDataFile {
  uri: string;
  type: string;
  name: string;
}

const request = async (options: RequestInit & { url: string }) => {
    const headers = new Headers({
        'Content-Type': 'application/json',
    });

    const token = await AsyncStorage.getItem(ACCESS_TOKEN);
    if (token) {
        headers.append('Authorization', 'Bearer ' + token);
    }

    const defaults: RequestInit = { headers };
    options = Object.assign({}, defaults, options);

    return fetch(options.url, options).then(response =>
        response.json().then(json => {
            if (!response.ok) {
                return Promise.reject(json);
            }
            return json;
        })
    );
};

const uploadRequest = async (url: string, formData: FormData) => {
    const token = await AsyncStorage.getItem(ACCESS_TOKEN);
    const headers = new Headers();
    if (token) {
        headers.append('Authorization', 'Bearer ' + token);
    }

    return fetch(url, {
        method: 'PUT',
        headers,
        body: formData,
    }).then(response =>
        response.json().then(json => {
            if (!response.ok) {
                return Promise.reject(json);
            }
            return json;
        })
    );
};

export function getCurrentUser() {
    if (!AsyncStorage.getItem(ACCESS_TOKEN)) {
        return Promise.reject("No access token set.");
    }

    return request({
        url: `${API_URL}:8080/user/me`,
        method: 'GET'
    });
}

export function UserAccumulate() {
    if (!AsyncStorage.getItem(ACCESS_TOKEN)) {
        return Promise.reject("No access token set.");
    }

    return request({
        url: `${API_URL}:8080/user/accumulate`,
        method: 'GET'
    });
}

export function login(loginRequest: { email: string; password: string; }) {
    return request({
        url: `${API_URL}:8080/auth/login`,
        method: 'POST',
        body: JSON.stringify(loginRequest)
    });
}

export function signup(signupRequest: { name: string; email: string; password: string; }) {
    return request({
        url: `${API_URL}:8080/auth/signup`,
        method: 'POST',
        body: JSON.stringify(signupRequest)
    });
}

export function updateUser(updateRequest: { name?: string; phone?: string; address?: string; dateOfBirth?: string;}) {
    return request({
        url: `${API_URL}:8080/user/update`,
        method: 'PUT',
        body: JSON.stringify(updateRequest)
    });
}

export function updateImage(imageUri: string) {
    const formData = new FormData();
    const file: FormDataFile = {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'profile.jpg',
    };
    formData.append('image', file as unknown as Blob); 

    return uploadRequest(`${API_URL}:8080/user/updateImage`, formData);
}
