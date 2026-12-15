"use client";

import { useParams } from "next/navigation";
import Cart from "@/Components/Cart";

export default function CheckoutCategoryPage() {
    const params = useParams();
    const category = params?.category === "labtest" ? "labtest" : "medicine";

    return <Cart title="Checkout" category={category} />;
}
