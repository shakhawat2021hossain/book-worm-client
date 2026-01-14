import { getCookie } from '@/lib/handleToken';
import { getUser } from '@/services/user/getUser';
import { IUser } from '@/types/user';
import NavbarClient from './NavbarClient';

const Navbar = async () => {
    const accessToken = await getCookie("accessToken") as string;
    const user = await getUser();

    return (
        <NavbarClient
            accessToken={accessToken}
            user={user as IUser}
        />
    );

};

export default Navbar;