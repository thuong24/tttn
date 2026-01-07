import { API_BASE_URL } from "@app/api/apiService";

const TAB_ICON_SIZE = 28;
const PRODUCT_CARD_BORDER_RADIUS = 12;
const ACTIVE_BUTTON_OPACITY = 0.5;

export {TAB_ICON_SIZE, PRODUCT_CARD_BORDER_RADIUS, ACTIVE_BUTTON_OPACITY};
export const ACCESS_TOKEN = 'accessToken';

export const OAUTH2_REDIRECT_URI = "shopzy://oauth2/redirect";
export const GOOGLE_AUTH_URL = `${API_BASE_URL}/oauth2/authorize/google?redirect_uri=` + OAUTH2_REDIRECT_URI;
export const FACEBOOK_AUTH_URL = API_BASE_URL + '/oauth2/authorize/facebook?redirect_uri=' + OAUTH2_REDIRECT_URI;
