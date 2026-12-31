import dynamicLinks from '@react-native-firebase/dynamic-links';
import { PACKAGE_NAME, BUNDLE_ID } from '@env';

const linkCache = new Map(); // Cache for dynamic links

export const createDynamicLink = async (ele) => {
    if (linkCache.has(ele)) {
        return linkCache.get(ele); // Return cached result
    }

    const link = await dynamicLinks().buildShortLink({
        link: ele,
        domainUriPrefix: 'https://companion99.page.link',
        android: {
            packageName: PACKAGE_NAME,
        },
        ios: {
            bundleId: BUNDLE_ID,
        },
    });

    //   console.log('Generated Link:', link);
    linkCache.set(ele, link); // Cache the result
    return link;
};