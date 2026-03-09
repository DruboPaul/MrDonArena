'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-hot-toast';
import {
    Send,
    MapPin,
    Phone,
    User,
    Truck,
    ChevronLeft,
    ShoppingBag,
    Loader2,
    Eye,
    EyeOff,
    Lock,
    Mail,
    UserPlus,
    LogIn,
    KeyRound
} from 'lucide-react';
import api from '@/lib/api';
import { useCartStore } from '@/store/useCartStore';
import { useAuthStore } from '@/store/useAuthStore';
import PublicLayout from '@/components/layout/PublicLayout';
import Link from 'next/link';

export default function CheckoutPage() {
    const { t } = useTranslation();
    const router = useRouter();
    const { items, total, clearCart } = useCartStore();
    const { user, token, setAuth } = useAuthStore() as any;

    const [isLoading, setIsLoading] = useState(false);
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showLoginPassword, setShowLoginPassword] = useState(false);
    const [checkoutMode, setCheckoutMode] = useState<'guest' | 'login'>(user ? 'guest' : 'guest');

    // Login form
    const [loginData, setLoginData] = useState({
        identifier: '',
        password: '',
    });

    const [formData, setFormData] = useState({
        recipientName: user?.name || '',
        phone: user?.phone || '',
        email: user?.email || '',
        age: user?.age ? String(user.age) : '',
        gender: user?.gender || '',
        district: user?.district || '',
        upazila: user?.upazila || '',
        postOffice: user?.postOffice || '',
        postalCode: user?.postalCode || '',
        fullAddress: user?.address || '',
        deliveryMethod: 'Sundarban Courier',
        password: '',
    });

    // Update form when user logs in
    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                recipientName: user.name || prev.recipientName,
                phone: user.phone || prev.phone,
                email: user.email || prev.email,
                age: user.age ? String(user.age) : prev.age,
                gender: user.gender || prev.gender,
                district: user.district || prev.district,
                upazila: user.upazila || prev.upazila,
                postOffice: user.postOffice || prev.postOffice,
                postalCode: user.postalCode || prev.postalCode,
                fullAddress: user.address || prev.fullAddress,
            }));
            setCheckoutMode('guest'); // Switch to form after login
        }
    }, [user]);

    if (items.length === 0) {
        return (
            <PublicLayout>
                <div className="h-[60vh] flex flex-col items-center justify-center text-center space-y-4">
                    <ShoppingBag size={64} className="text-gray-200" />
                    <h2 className="text-xl font-bold text-text-black">Your cart is empty</h2>
                    <Link href="/medicines" className="bg-primary text-white px-6 py-2 rounded-md font-bold text-sm hover:bg-primary-hover transition-all">
                        Browse Medicines
                    </Link>
                </div>
            </PublicLayout>
        );
    }

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoggingIn(true);
        try {
            const { data } = await api.post('/auth/login', {
                email: loginData.identifier.includes('@') ? loginData.identifier : undefined,
                phone: !loginData.identifier.includes('@') ? loginData.identifier : undefined,
                password: loginData.password,
            });
            setAuth(data.token, data.user);
            toast.success('Logged in successfully! Your details have been filled.');
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Login failed');
        } finally {
            setIsLoggingIn(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const orderItems = items.map(item => ({
                medicineId: item.medicineId,
                potency: item.potency,
                quantity: item.quantity
            }));

            const payload = {
                items: orderItems,
                deliveryInfo: {
                    fullName: formData.recipientName,
                    phone: formData.phone,
                    district: formData.district,
                    upazila: formData.upazila,
                    postOffice: formData.postOffice,
                    postalCode: formData.postalCode,
                    fullAddress: formData.fullAddress,
                    deliveryMethod: formData.deliveryMethod
                },
                email: formData.email,
                age: formData.age,
                gender: formData.gender,
                password: formData.password || undefined,
            };

            const headers: any = {};
            if (token) {
                headers.Authorization = `Bearer ${token}`;
            }

            const { data } = await api.post('/orders', payload, { headers });

            toast.success('Order placed successfully!');
            clearCart();
            router.push(`/orders/${data.order?.id || data.id}/success`);
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to place order');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <PublicLayout>
            <div className="max-w-6xl mx-auto p-6 md:p-12 space-y-8 animate-in fade-in duration-500">
                <Link href="/medicines" className="inline-flex items-center gap-2 text-xs font-black text-gray-400 hover:text-primary uppercase tracking-widest transition-colors">
                    <ChevronLeft size={16} /> Back to Catalog
                </Link>

                <h1 className="text-4xl font-black text-text-black tracking-tighter">Checkout Details</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
                    {/* Form Side */}
                    <div className="lg:col-span-2 space-y-6">

                        {/* Login/Guest Toggle — only show if not logged in */}
                        {!user && (
                            <div className="bg-white rounded-3xl border border-border-soft shadow-sm overflow-hidden">
                                <div className="grid grid-cols-2">
                                    <button
                                        type="button"
                                        onClick={() => setCheckoutMode('guest')}
                                        className={`py-4 text-sm font-black uppercase tracking-widest transition-all ${checkoutMode === 'guest'
                                                ? 'bg-primary text-white'
                                                : 'bg-white text-gray-400 hover:text-gray-600'
                                            }`}
                                    >
                                        <UserPlus size={16} className="inline mr-2" />
                                        Guest / New Account
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setCheckoutMode('login')}
                                        className={`py-4 text-sm font-black uppercase tracking-widest transition-all ${checkoutMode === 'login'
                                                ? 'bg-primary text-white'
                                                : 'bg-white text-gray-400 hover:text-gray-600'
                                            }`}
                                    >
                                        <LogIn size={16} className="inline mr-2" />
                                        Login to Account
                                    </button>
                                </div>

                                {/* Login Form */}
                                {checkoutMode === 'login' && (
                                    <form onSubmit={handleLogin} className="p-8 space-y-6 animate-in fade-in duration-300">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Email or Phone Number</label>
                                            <div className="relative">
                                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                                                <input
                                                    type="text"
                                                    required
                                                    placeholder="Email or Phone"
                                                    className="w-full pl-12 pr-4 py-3 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary/10 transition-all"
                                                    value={loginData.identifier}
                                                    onChange={(e) => setLoginData({ ...loginData, identifier: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Password</label>
                                            <div className="relative">
                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                                                <input
                                                    type={showLoginPassword ? 'text' : 'password'}
                                                    required
                                                    placeholder="Enter password"
                                                    className="w-full pl-12 pr-12 py-3 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary/10 transition-all"
                                                    value={loginData.password}
                                                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500"
                                                >
                                                    {showLoginPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                                </button>
                                            </div>
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={isLoggingIn}
                                            className="w-full bg-primary hover:bg-primary-hover text-white font-black py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                        >
                                            {isLoggingIn ? <Loader2 className="animate-spin" size={18} /> : <LogIn size={18} />}
                                            Login & Continue
                                        </button>
                                    </form>
                                )}
                            </div>
                        )}

                        {/* Logged-in user badge */}
                        {user && (
                            <div className="bg-green-50 p-4 rounded-2xl border border-green-100 flex items-center gap-3">
                                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-black">
                                    {user.name?.charAt(0) || 'U'}
                                </div>
                                <div>
                                    <p className="text-sm font-black text-green-900">Logged in as {user.name}</p>
                                    <p className="text-xs text-green-600">{user.phone || user.email}</p>
                                </div>
                            </div>
                        )}

                        {/* Show main checkout form in guest mode or when logged in */}
                        {(checkoutMode === 'guest' || user) && (
                            <form id="checkout-form" onSubmit={handleSubmit} className="space-y-8">
                                {/* Shipping Information */}
                                <div className="bg-white p-8 rounded-3xl border border-border-soft shadow-sm space-y-6">
                                    <div className="flex items-center gap-3 text-primary border-b border-border-soft pb-4">
                                        <Truck size={24} />
                                        <h3 className="text-lg font-black uppercase tracking-tight">Shipping Information</h3>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Full Name (Required)</label>
                                            <div className="relative">
                                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                                                <input
                                                    type="text"
                                                    required
                                                    className="w-full pl-12 pr-4 py-3 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary/10 transition-all"
                                                    value={formData.recipientName}
                                                    onChange={(e) => setFormData({ ...formData, recipientName: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Phone Number (Required)</label>
                                            <div className="relative">
                                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                                                <input
                                                    type="tel"
                                                    required
                                                    placeholder="01XXXXXXXXX"
                                                    className="w-full pl-12 pr-4 py-3 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary/10 transition-all"
                                                    value={formData.phone}
                                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Email */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Email (Optional — for invoice delivery)</label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                                            <input
                                                type="email"
                                                placeholder="your@email.com"
                                                className="w-full pl-12 pr-4 py-3 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary/10 transition-all"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    {/* Demographics */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Age (Optional)</label>
                                            <input
                                                type="number"
                                                className="w-full px-4 py-3 bg-offwhite border border-border-soft rounded-xl text-sm font-bold"
                                                value={formData.age || ''}
                                                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Gender (Optional)</label>
                                            <select
                                                className="w-full px-4 py-3 bg-offwhite border border-border-soft rounded-xl text-sm font-bold"
                                                value={formData.gender || ''}
                                                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                            >
                                                <option value="">Select Gender</option>
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Address */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">District</label>
                                            <input
                                                type="text"
                                                required
                                                className="w-full px-4 py-3 bg-offwhite border border-border-soft rounded-xl text-sm font-bold"
                                                value={formData.district}
                                                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Upazila</label>
                                            <input
                                                type="text"
                                                required
                                                className="w-full px-4 py-3 bg-offwhite border border-border-soft rounded-xl text-sm font-bold"
                                                value={formData.upazila}
                                                onChange={(e) => setFormData({ ...formData, upazila: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Full Address</label>
                                        <textarea
                                            required
                                            rows={3}
                                            className="w-full px-4 py-3 bg-offwhite border border-border-soft rounded-xl text-sm font-bold"
                                            value={formData.fullAddress}
                                            onChange={(e) => setFormData({ ...formData, fullAddress: e.target.value })}
                                        />
                                    </div>

                                    {/* Delivery Medium */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Delivery Medium</label>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                            {['Sundarban Courier', 'SA Paribahan', 'Post Office', 'Pathao', 'Steadfast', 'Other'].map((method) => (
                                                <button
                                                    key={method}
                                                    type="button"
                                                    onClick={() => setFormData({ ...formData, deliveryMethod: method })}
                                                    className={`px-4 py-3 rounded-xl text-xs font-black uppercase tracking-widest border transition-all ${formData.deliveryMethod === method
                                                        ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20'
                                                        : 'bg-white text-gray-500 border-gray-200 hover:border-primary/30 hover:text-primary'
                                                        }`}
                                                >
                                                    {method}
                                                </button>
                                            ))}
                                        </div>
                                        {formData.deliveryMethod === 'Other' && (
                                            <input
                                                type="text"
                                                placeholder="Specify Courier Name"
                                                className="w-full mt-2 px-4 py-3 bg-offwhite border border-border-soft rounded-xl text-sm font-bold"
                                                onChange={(e) => setFormData({ ...formData, deliveryMethod: e.target.value })}
                                            />
                                        )}
                                    </div>
                                </div>

                                {/* Account Creation Section — only for guest users */}
                                {!user && (
                                    <div className="bg-white p-8 rounded-3xl border border-border-soft shadow-sm space-y-6">
                                        <div className="flex items-center gap-3 text-blue-600 border-b border-border-soft pb-4">
                                            <KeyRound size={24} />
                                            <div>
                                                <h3 className="text-lg font-black uppercase tracking-tight">Account Setup</h3>
                                                <p className="text-xs text-gray-400 font-bold normal-case mt-0.5">An account will be created automatically to track your order</p>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                                Set Password (Optional — if empty, your phone number will be used)
                                            </label>
                                            <div className="relative">
                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                                                <input
                                                    type={showPassword ? 'text' : 'password'}
                                                    placeholder="Choose a password"
                                                    className="w-full pl-12 pr-12 py-3 bg-offwhite border border-border-soft rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary/10 transition-all"
                                                    value={formData.password}
                                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500"
                                                >
                                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                            <p className="text-xs text-blue-700 leading-relaxed">
                                                💡 <strong>Tip:</strong> After your order is placed, you can login with your <strong>Phone Number</strong> and your chosen password (or your phone number as password if left empty) to track your order status.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </form>
                        )}
                    </div>

                    {/* Summary Side */}
                    <div className="space-y-6">
                        <div className="bg-white p-8 rounded-3xl border border-border-soft shadow-xl sticky top-24">
                            <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                                <ShoppingBag size={20} className="text-primary" />
                                Cart Summary
                            </h3>

                            <div className="space-y-4 max-h-[40vh] overflow-y-auto mb-8 pr-2 custom-scrollbar">
                                {items.map((item) => (
                                    <div key={`${item.medicineId}-${item.potency}`} className="flex justify-between items-start py-3 border-b border-gray-50 last:border-0">
                                        <div>
                                            <p className="text-xs font-black text-text-black">{item.name}</p>
                                            <p className="text-[10px] font-bold text-primary mt-1">{item.potency} × {item.quantity}</p>
                                        </div>
                                        <p className="text-sm font-black text-text-black">৳{item.price * item.quantity}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-3 pt-6 border-t border-border-soft">
                                <div className="flex justify-between text-xs font-bold text-gray-500">
                                    <span>Subtotal</span>
                                    <span>৳{total}</span>
                                </div>
                                <div className="flex justify-between text-xs font-bold text-gray-500">
                                    <span>Shipping</span>
                                    <span className="text-green-600 uppercase">Calculated Later</span>
                                </div>
                                <div className="flex justify-between text-2xl font-black text-primary pt-4 mt-2 border-t-2 border-dashed border-gray-100">
                                    <span>Total</span>
                                    <span>৳{total}</span>
                                </div>
                            </div>

                            <button
                                type="submit"
                                form="checkout-form"
                                disabled={isLoading || checkoutMode === 'login'}
                                className="w-full bg-primary hover:bg-primary-hover text-white font-black py-4 mt-8 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-2xl shadow-primary/30 disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98]"
                            >
                                {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                                CONFIRM ORDER
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
