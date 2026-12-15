import { createMedicineCart, getMedicineCart } from "@/Redux/ActionCreators/MedicineCartActionCreators";
import { createLabtestCart, getLabtestCart } from "@/Redux/ActionCreators/LabtestCartActionCreators";

const MED_KEY = "hc_guest_med_cart";
const LAB_KEY = "hc_guest_lab_cart";

function emitUpdate() {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("guest-cart-updated"));
    }
}

function readList(key) {
    if (typeof window === "undefined") return [];
    try {
        const raw = localStorage.getItem(key);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function writeList(key, list) {
    if (typeof window === "undefined") return;
    try {
        localStorage.setItem(key, JSON.stringify(list));
        emitUpdate();
    } catch {
        // ignore storage quota errors
    }
}

/* ───────── Guest Medicine Cart ───────── */

export function getGuestMedCart() {
    return readList(MED_KEY);
}

export function addGuestMedItem(item, qty = 1) {
    if (!item?._id) return;
    const list = getGuestMedCart();
    const maxStock = Number(item.stockQuantity) > 0 ? Number(item.stockQuantity) : 99;
    const idx = list.findIndex((x) => x.medicineId === item._id);
    const pic = Array.isArray(item.pic) ? item.pic[0] : item.pic;
    const finalPrice = Number(item.finalPrice) || 0;
    const basePrice = Number(item.basePrice) || finalPrice;

    if (idx !== -1) {
        const nextQty = Math.min(maxStock, (Number(list[idx].qty) || 1) + qty);
        list[idx] = {
            ...list[idx],
            qty: nextQty,
            total: finalPrice * nextQty,
            price: finalPrice,
            basePrice,
            stock: item.stock !== false,
            stockQuantity: maxStock,
        };
    } else {
        const safeQty = Math.min(maxStock, Math.max(1, qty));
        list.unshift({
            _id: `guest-med-${item._id}`,
            medicineId: item._id,
            name: item.name,
            pic,
            price: finalPrice,
            basePrice,
            discount: Number(item.discount) || 0,
            brand: item.manufacturer?.name || item.manufacturer || "Verified Pharmacy",
            medicineCategory: item.medicineCategory?.name || item.medicineCategory || "Pharmacy",
            description: item.description || "",
            expireDate: item.expireDate || "",
            stock: item.stock !== false,
            stockQuantity: maxStock,
            qty: safeQty,
            total: finalPrice * safeQty,
            isGuest: true,
        });
    }
    writeList(MED_KEY, list);
}

export function updateGuestMedQty(idOrMedId, qty) {
    const list = getGuestMedCart();
    const updated = list.map((x) => {
        if (x._id !== idOrMedId && x.medicineId !== idOrMedId) return x;
        const maxStock = Number(x.stockQuantity) > 0 ? Number(x.stockQuantity) : 99;
        const safeQty = Math.min(maxStock, Math.max(1, Number(qty) || 1));
        return {
            ...x,
            qty: safeQty,
            total: Number(x.price || 0) * safeQty,
        };
    });
    writeList(MED_KEY, updated);
}

export function removeGuestMedItem(idOrMedId) {
    const list = getGuestMedCart().filter(
        (x) => x._id !== idOrMedId && x.medicineId !== idOrMedId
    );
    writeList(MED_KEY, list);
}

export function clearGuestMedCart() {
    writeList(MED_KEY, []);
}

/* ───────── Guest Lab Test Cart ───────── */

export function getGuestLabCart() {
    return readList(LAB_KEY);
}

export function addGuestLabItem(item, bookingType = "Home Collection") {
    if (!item?._id) return;
    const list = getGuestLabCart();
    const exists = list.some((x) => x.labtestId === item._id);
    if (exists) return;

    const pic = Array.isArray(item.pic) ? item.pic[0] : item.pic;
    const finalPrice = Number(item.finalPrice) || 0;
    const basePrice = Number(item.basePrice) || finalPrice;

    list.unshift({
        _id: `guest-lab-${item._id}`,
        labtestId: item._id,
        name: item.name,
        pic,
        price: finalPrice,
        basePrice,
        discount: Number(item.discount) || 0,
        labtestCategory: item.labtestCategory?.name || item.labtestCategory || "Diagnostic",
        lab: item.lab?.name || item.lab || "Certified Lab",
        sampleType: item.sampleRequired || item.sampleType || "Blood / Standard",
        preperation: item.preperation || "",
        reportTime: item.reportTime || "24 Hours",
        description: item.description || "",
        bookingType,
        total: finalPrice,
        isGuest: true,
    });
    writeList(LAB_KEY, list);
}

export function removeGuestLabItem(idOrLabId) {
    const list = getGuestLabCart().filter(
        (x) => x._id !== idOrLabId && x.labtestId !== idOrLabId
    );
    writeList(LAB_KEY, list);
}

export function clearGuestLabCart() {
    writeList(LAB_KEY, []);
}

/* ───────── Merge Guest Cart on Login ───────── */

export function mergeGuestCartsOnLogin(dispatch, userId) {
    if (!dispatch || !userId) return;
    const guestMeds = getGuestMedCart();
    const guestLabs = getGuestLabCart();

    if (guestMeds.length > 0) {
        guestMeds.forEach((item) => {
            if (item.medicineId && !String(item.medicineId).startsWith("demo-")) {
                dispatch(
                    createMedicineCart({
                        user: userId,
                        medicine: item.medicineId,
                        qty: item.qty || 1,
                        total: item.total || item.price || 0,
                    })
                );
            }
        });
        clearGuestMedCart();
        setTimeout(() => dispatch(getMedicineCart()), 350);
    }

    if (guestLabs.length > 0) {
        guestLabs.forEach((item) => {
            if (item.labtestId && !String(item.labtestId).startsWith("demo-")) {
                dispatch(
                    createLabtestCart({
                        user: userId,
                        labtest: item.labtestId,
                        total: item.total || item.price || 0,
                    })
                );
            }
        });
        clearGuestLabCart();
        setTimeout(() => dispatch(getLabtestCart()), 350);
    }
}
