export const expiredNews = (expiresAt) => {
    const parsedDate =
        expiresAt && expiresAt.length > 0
            ? new Date(expiresAt)
            : null;

    const todayDate = new Date();
    // console.log(parsedDate, todayDate);


    if (parsedDate && parsedDate.getTime() < todayDate.getTime()) {
        return true;
    }

    return false

}