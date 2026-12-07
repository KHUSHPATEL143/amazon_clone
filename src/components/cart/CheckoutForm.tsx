"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations/checkout";
import { placeOrderAction } from "@/actions/order.actions";

export function CheckoutForm({ defaultName }: { defaultName?: string }) {
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: defaultName || "",
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  const onSubmit = async (data: CheckoutInput) => {
    setServerError("");
    const result = await placeOrderAction(data);
    if (result && !result.success) {
      setServerError(result.message);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-xl border border-gray-200 bg-white p-6"
    >
      <h2 className="text-lg font-semibold text-gray-900">Shipping Address</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
            Full Name
          </label>
          <input
            id="fullName"
            type="text"
            {...register("fullName")}
            aria-describedby={errors.fullName ? "fullName-error" : undefined}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
          {errors.fullName && (
            <p id="fullName-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
            Phone Number
          </label>
          <input
            id="phone"
            type="tel"
            {...register("phone")}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
          {errors.phone && (
            <p id="phone-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="addressLine" className="block text-sm font-medium text-gray-700">
          Street Address
        </label>
        <input
          id="addressLine"
          type="text"
          {...register("addressLine")}
          aria-describedby={errors.addressLine ? "addressLine-error" : undefined}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
        />
        {errors.addressLine && (
          <p id="addressLine-error" role="alert" className="mt-1 text-xs text-red-600">
            {errors.addressLine.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="city" className="block text-sm font-medium text-gray-700">
            City
          </label>
          <input
            id="city"
            type="text"
            {...register("city")}
            aria-describedby={errors.city ? "city-error" : undefined}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
          {errors.city && (
            <p id="city-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.city.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="state" className="block text-sm font-medium text-gray-700">
            State
          </label>
          <input
            id="state"
            type="text"
            {...register("state")}
            aria-describedby={errors.state ? "state-error" : undefined}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
          {errors.state && (
            <p id="state-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.state.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="pincode" className="block text-sm font-medium text-gray-700">
            PIN / Postal Code
          </label>
          <input
            id="pincode"
            type="text"
            {...register("pincode")}
            aria-describedby={errors.pincode ? "pincode-error" : undefined}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
          {errors.pincode && (
            <p id="pincode-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.pincode.message}
            </p>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
        <strong>Payment Method:</strong> Cash on Delivery (Pay when your order is delivered)
      </div>

      {serverError && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-sky-600 py-3 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
      >
        {isSubmitting ? "Placing Order..." : "Place Order (Cash on Delivery)"}
      </button>
    </form>
  );
}
