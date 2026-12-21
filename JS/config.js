/* بوابة الوسائط: كلمة المرور تتحقق على السيرفر، والصور تفتح بروابط مؤقتة */
const MEDIA_CONFIG = {
    endpoint: "https://csisyknaradmdkofzuif.supabase.co/functions/v1/media-gate",
    site: "zeyad",
    prefix: "albums/"
};

function mediaToken() {

    const token =
        sessionStorage.getItem("mediaToken") || "";

    const expiresAt =
        Number(sessionStorage.getItem("mediaTokenExpires") || 0);

    if (!token || !expiresAt || Date.now() >= expiresAt) {

        sessionStorage.removeItem("mediaToken");
        sessionStorage.removeItem("mediaTokenExpires");

        return "";

    }

    return token;

}

function clearMediaToken() {

    sessionStorage.removeItem("mediaToken");
    sessionStorage.removeItem("mediaTokenExpires");

}

async function requestSignedUrls(paths) {

    const token =
        mediaToken();

    if (!token) {

        throw new Error("unauthorized");

    }

    const response =
        await fetch(
            MEDIA_CONFIG.endpoint,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    action: "sign",
                    site: MEDIA_CONFIG.site,
                    token: token,
                    paths: paths
                })
            }
        );

    if (response.status === 401) {

        clearMediaToken();

        throw new Error("unauthorized");

    }

    if (!response.ok) {

        throw new Error("sign_failed");

    }

    const data =
        await response.json();

    return data.urls || {};

}

const MEDIA_FOLDER_SLUGS = {
    "birthday-19": "birthday-19",
    "bus-cuteness": "bus-cuteness",
    "camera-chaos": "camera-chaos",
    "mall-arab": "mall-arab",
    "salah-citadel": "salah-citadel",
    "university-day": "university-day",
    "تربيه عسكري بسبوسه": "ar-419634d6c7",
    "خروجة مول العرب Z&B": "ar-1a51136f9c",
    "عبثيات بالكاميرا": "ar-77ab5ea843",
    "عبثيات يوم جامعه": "ar-e398cdc903",
    "عيد ميلاد بسبوسه ال19": "ar-9bbe239094",
    "قلعة صلاح الدين": "ar-068573c22b",
    "كياته (بوسي و زيزوووو)": "ar-35d7724180",
    "كياته في الاتوبيس": "ar-4a175ca7bc",
    "يوم بعد ما كلو مشي الا احنااا 😂": "ar-a65c3503d4",
    "يوم جامعه لوحدنا من تصويري (زيزوو)": "ar-fc63dae8b0",
    "يوم في الجامعه لوحدنا": "ar-07f1cea21c"
};

function mediaPath(folder, fileName) {

    const slug =
        MEDIA_FOLDER_SLUGS[folder] || folder;

    return `${MEDIA_CONFIG.prefix}${slug}/${fileName}`;

}
