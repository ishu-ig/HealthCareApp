"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getMedicineCart } from "@/Redux/ActionCreators/MedicineCartActionCreators";
import { getLabtestCart } from "@/Redux/ActionCreators/LabtestCartActionCreators";
import {
    getGuestMedCart,
    getGuestLabCart,
    mergeGuestCartsOnLogin,
} from "./guestCart";

export function useCartData() {
    const dispatch = useDispatch();
    const MedicineCartStateData = useSelector((s) => s.MedicineCartStateData) || [];
    const LabtestCartStateData = useSelector((s) => s.LabtestCartStateData) || [];

    const [userId, setUserId] = useState(null);
    const [guestMeds, setGuestMeds] = useState([]);
    const [guestLabs, setGuestLabs] = useState([]);
    const [loading, setLoading] = useState(true);

    const syncAuthAndGuest = useCallback(() => {
        if (typeof window === "undefined") return;
        const uid = localStorage.getItem("userid");
        setUserId(uid || null);
        setGuestMeds(getGuestMedCart());
        setGuestLabs(getGuestLabCart());
    }, []);

    useEffect(() => {
        syncAuthAndGuest();
        const uid = typeof window !== "undefined" ? localStorage.getItem("userid") : null;
        if (uid) {
            dispatch(getMedicineCart());
            dispatch(getLabtestCart());
            mergeGuestCartsOnLogin(dispatch, uid);
        }
        const t = setTimeout(() => setLoading(false), 200);

        const onGuestUpdate = () => {
            setGuestMeds(getGuestMedCart());
            setGuestLabs(getGuestLabCart());
        };
        const onStorage = () => syncAuthAndGuest();

        window.addEventListener("guest-cart-updated", onGuestUpdate);
        window.addEventListener("storage", onStorage);
        return () => {
            clearTimeout(t);
            window.removeEventListener("guest-cart-updated", onGuestUpdate);
            window.removeEventListener("storage", onStorage);
        };
    }, [dispatch, syncAuthAndGuest]);

    const medItems = useMemo(() => {
        if (!userId) return guestMeds;
        return MedicineCartStateData.filter((x) => (x.user?._id || x.user) === userId).map(
            (x) => {
                const med = x.medicine || {};
                const price = Number(med.finalPrice) || 0;
                const basePrice = Number(med.basePrice) || price;
                const qty = Number(x.qty) || 1;
                return {
                    _id: x._id,
                    user: x.user?._id || x.user,
                    medicineId: med._id,
                    name: med.name || "Medicine",
                    pic: Array.isArray(med.pic) ? med.pic[0] : med.pic,
                    price,
                    basePrice,
                    discount: Number(med.discount) || (basePrice > price ? Math.round(((basePrice - price) / basePrice) * 100) : 0),
                    brand: med.manufacturer?.name || med.manufacturer || "Verified Pharmacy",
                    medicineCategory: med.medicineCategory?.name || med.medicineCategory || "Pharmacy",
                    description: med.description || "",
                    expireDate: med.expireDate || "",
                    stock: med.stock !== false,
                    stockQuantity: Number(med.stockQuantity ?? 99),
                    qty,
                    total: price > 0 ? price * qty : Number(x.total || 0),
                    isGuest: false,
                };
            }
        );
    }, [userId, MedicineCartStateData, guestMeds]);

    const labItems = useMemo(() => {
        if (!userId) return guestLabs;
        return LabtestCartStateData.filter((x) => (x.user?._id || x.user) === userId).map(
            (x) => {
                const test = x.labtest || {};
                const price = Number(test.finalPrice) || Number(x.total) || 0;
                const basePrice = Number(test.basePrice) || price;
                return {
                    _id: x._id,
                    user: x.user?._id || x.user,
                    labtestId: test._id,
                    name: test.name || "Diagnostic Lab Test",
                    pic: Array.isArray(test.pic) ? test.pic[0] : test.pic,
                    price,
                    basePrice,
                    discount: Number(test.discount) || (basePrice > price ? Math.round(((basePrice - price) / basePrice) * 100) : 0),
                    labtestCategory: test.labtestCategory?.name || test.labtestCategory || "Diagnostic",
                    lab: test.lab?.name || test.lab || "Certified Lab",
                    sampleType: test.sampleRequired || test.sampleType || "Blood / Standard",
                    preperation: test.preperation || "",
                    reportTime: test.reportTime || "24 Hours",
                    description: test.description || "",
                    total: price,
                    isGuest: false,
                };
            }
        );
    }, [userId, LabtestCartStateData, guestLabs]);

    const medCount = medItems.length;
    const labCount = labItems.length;
    const totalCount = medCount + labCount;

    return {
        userId,
        isLoggedIn: Boolean(userId),
        medItems,
        labItems,
        medCount,
        labCount,
        totalCount,
        loading,
        refreshCart: () => {
            if (userId) {
                dispatch(getMedicineCart());
                dispatch(getLabtestCart());
            } else {
                syncAuthAndGuest();
            }
        },
    };
}
