import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getMyInfo, changePassword, deleteAccount } from "../services/userService";
import { type UserInfo, type ChangePasswordRequest, type DeleteAccountRequest } from "../types/user";
import { useNavigate } from "react-router-dom";

function SettingsPage(){
    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [userInfo, setUserInfo] = useState<UserInfo | null>(null);

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [passwordSuccess, setPasswordSuccess] = useState("");
    const [changingPassword, setChangingPassword] = useState(false);

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deletingAccount, setDeletingAccount] = useState(false);
    const [deleteError, setDeleteError] = useState("");
    const [deletePassword, setDeletePassword] = useState("");
    
    useEffect(() => {
        async function fetchUserInfo(){
            setError("");

            if(!token){
                return;
            }

            try{
                setLoading(true);

                setUserInfo(await getMyInfo(token));
            }
            catch(error){
                if(error instanceof Error){
                    setError(error.message);

                    logout();
                }
                else{
                    setError("An unknown error occurred");
                }
            }
            finally{
                setLoading(false);
            }
        }

        fetchUserInfo();
    }, [token]);

    async function handleChangePassword(event: React.FormEvent<HTMLFormElement>){
        event.preventDefault();

        setPasswordError("");
        setPasswordSuccess("");

        if(!token){
            setPasswordError("You must be logged in.");
            return;
        }

        if(newPassword !== confirmPassword){
            setPasswordError("New passwords do not match");
            return;
        }

        if(newPassword.length < 8){
            setPasswordError("New password must contain at least 8 characters.");
            return;
        }

        const request: ChangePasswordRequest = {
            currentPassword,
            newPassword
        }

        try{
            setChangingPassword(true);

            await changePassword(token, request);

            setPasswordSuccess("Password changed seuccessfully!");

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
        }
        catch(error){
            if(error instanceof Error){
                setPasswordError(error.message);
            }
            else{
                setPasswordError("An unknown error occurred");
            }
        }
        finally{
            setChangingPassword(false);
        }
    }

    async function handleDeleteAccount()
    {
        if(!token){
            setDeleteError("User is not logged in.");
            return;
        }

        try{
            setDeletingAccount(true);
            setDeleteError("");

            const deleteAccountRequest: DeleteAccountRequest = {
                password: deletePassword
            }

            await deleteAccount(token!, deleteAccountRequest);

            sessionStorage.setItem("accountDeleteSuccess", "true");
            logout();

            navigate("/login", { replace: true });
        }
        catch(error){
            if(error instanceof Error){
                setDeleteError(error.message);
            }
            else{
                setDeleteError("An unknown error occurred");
            }
        }
        finally{
            setDeletingAccount(false);
        }
    }

    return (
        <div className="space-y-8">
            {userInfo && (
                <div className="mx-auto max-w-2xl space-y-6">
                    <h1 className="text-3xl font-bold">Settings</h1>
                    <section className="max-w-2xl rounded-xl border border-slate-700 bg-slate-800 p-6">
                        <div className="mb-6">
                            <h1 className="text-lg font-semibold text-white">
                                Account information
                            </h1>
                            <p className="mt-1 text-sm text-slate-400">
                                Your personal account details.
                            </p>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <p className="text-sm text-slate-400">Username</p>
                                <p className="mt-1 font-medium text-white">
                                    {userInfo.userName}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-slate-400">Email</p>
                                <p className="mt-1 font-medium text-white">
                                    {userInfo.email}    
                                </p>
                            </div>
                        </div>
                    </section>

                    <section className="max-w-2xl rounded-xl border border-slate-700 bg-slate-800 p-6">
                        <div className="mb-6">
                            <h2 className="text-lg font-semibold text-white">
                                Change Password
                            </h2>
                            <p className="mt-1 text-sm text-slate-400">
                                Update your account password.
                            </p>
                        </div>

                        <form onSubmit={handleChangePassword} className="space-y-5" method="POST">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Current password
                                </label>
                                <input
                                    type="password"
                                    autoComplete="current-password"
                                    value={currentPassword}
                                    onChange={e => setCurrentPassword(e.target.value)}
                                    required
                                    className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-2.5 text-white outline-none focus:border-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    New password
                                </label>
                                <input
                                    type="password"
                                    autoComplete="new-password"
                                    value={newPassword}
                                    onChange={e => setNewPassword(e.target.value)}
                                    required
                                    minLength={8}
                                    className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-2.5 text-white outline-none focus:border-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Confirm new password
                                </label>
                                <input
                                    type="password"
                                    autoComplete="new-password"
                                    value={confirmPassword}
                                    onChange={e => setConfirmPassword(e.target.value)}
                                    required
                                    minLength={8}
                                    className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-2.5 text-white outline-none focus:border-indigo-500"
                                />
                            </div>

                            {passwordError && (
                                <p className="text-sm text-red-400">{passwordError}</p>
                            )}

                            {passwordSuccess && (
                                <p className="text-sm text-green-400">{passwordSuccess}</p>
                            )}

                            <button
                                type="submit"
                                disabled={changingPassword}
                                className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {changingPassword ? "Changing..." : "Change Password"}
                            </button>
                        </form>
                    </section>

                    <section className="max-w-2xl rounded-xl border border-red-900/50 bg-slate-800 p-6">
                        <h2 className="text-lg font-semibold text-red-400">
                            Delete Account
                        </h2>
                        <p className="mt-1 text-sm text-slate-400">
                            Delete your account permamently.
                        </p>
                        <button 
                            type="button"
                            className="mt-6 rounded-lg bg-red-600 px-5 py-2.5 font-medium text-white transition hover:bg-red-500"
                            onClick={() => setShowDeleteModal(true)}
                        >
                            Delete account
                        </button>
                    </section>

                    {showDeleteModal && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                            <div
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="delete-modal-title"
                                className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-800 p-6 shadow-xl"
                            >

                                <h2
                                    id="delete-modal-title"
                                    className="text-xl font-bold text-white"
                                >
                                    Delete Account?
                                </h2>

                                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                                    Are you sure you want to permanently delete your account?
                                    ALl your games and associated data will also be deleted.
                                </p>

                                <p className="mt-3 text-sm font-medium text-red-400">
                                    This action cannot be undone.
                                </p>

                                <div className="mt-4">
                                    <label
                                        htmlFor="delete-password"
                                        className="mb-2 block text-sm front-medium text-slate-300"
                                    >
                                        Enter your current password
                                    </label>

                                    <input
                                        required
                                        id="delete-password"
                                        type="password"
                                        value={deletePassword}
                                        onChange={(event) => setDeletePassword(event.target.value)}
                                        placeholder="Current Password"
                                        autoComplete="current-password"
                                        className="w-full rounded-lg border border-slate-600 bg-slate-900 p-3 text-white focus:border-blue-500 focus:outline-none"
                                    >
                                    </input>
                                </div>

                                {deleteError && (
                                    <p className="mt-4 text-sm text-red-400">
                                        {deleteError}
                                    </p>
                                )}

                                <div className="mt-6 flex justify-between gap-3">
                                    <button
                                        type="button"
                                        disabled={deletingAccount}
                                        onClick={() => {
                                            setShowDeleteModal(false);
                                            setDeleteError("");
                                            setDeletePassword("");
                                        }}
                                        className="rounded-lg border border-slate-600 px-4 py-2.5 font-medium text-slate-300 transition hover:bg-slate-700 disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="button"
                                        disabled={deletingAccount || !deletePassword.trim()}
                                        onClick={handleDeleteAccount}
                                        className="rounded-lg bg-red-600 px-4 py-2.5 font-medium text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {deletingAccount ? "Deleting..." : "Delete permanently"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {loading && <p>Loading data...</p>}
            {error && <p className="text-red-500">{error}</p>}
        </div>
    );
}

export default SettingsPage;