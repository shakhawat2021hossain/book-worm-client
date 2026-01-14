import Navbar from "@/components/shared/Navbar";

const ProtectedLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <>
            <Navbar/>
            {children}
            {/* <Footer /> */}
        </>
    );
};

export default ProtectedLayout;