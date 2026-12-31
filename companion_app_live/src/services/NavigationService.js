import { createNavigationContainerRef } from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef();

export function navigate(name, params) {
    if (navigationRef.isReady()) {
        navigationRef.navigate(name, params);
    }
}

export const GoBack = () => {
    if (navigationRef.isReady()) {
        navigationRef.goBack()
    }
}
