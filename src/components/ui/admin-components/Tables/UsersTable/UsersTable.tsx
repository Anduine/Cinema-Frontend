"use client";

import Link from "next/link";
import { PAGES } from "@/config/pages.config";
import { UserProfile } from "@/types";
import ImageWithFallback from "@/components/ui/ImageWithFallback/ImageWithFallback";

import stylesTable from "../Table.module.css";
import { getAvatarURL } from "@/config/avatar.config";

interface Props {
  users: UserProfile[];
  handleDelete: (id: string, username: string) => void;
}

function UsersTable({ users, handleDelete }: Props) {
  if (users.length === 0) {
    return <div className={stylesTable.empty}>Юзери відсутні</div>;
  }

  return (
    <div className={stylesTable.tableWrapper}>
      <table className={stylesTable.table}>
        <thead>
          <tr>
            <th>Аватар</th>
            <th>Юзернейм</th>
            <th>Email</th>
            <th>Роль</th>
            <th>Останнє оновлення</th>
            <th>Дії</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td className={stylesTable.posterCell}>
                <ImageWithFallback
                  src={getAvatarURL(user.avatarURL)}
                  alt={user.username}
                  width={50}
                  height={50}
                  className={stylesTable.avatar}
                />
              </td>
              <td>
                <div className={stylesTable.title}>
                  <span className={stylesTable.mainText}>{user.username}</span>
                </div>
              </td>
              <td>{user.email}</td>
              <td>
                <span className={`${stylesTable.badge} ${user.role === "admin" ? stylesTable.adminBadge : ""}`}>{user.role}</span>
              </td>
              <td>
                <span className={stylesTable.mutedText}>{new Date(user.updatedAt).toLocaleString("uk-UA")}</span>
              </td>
              <td>
                <div className={stylesTable.actions}>
                  <Link href={PAGES.ADMIN.USERS_EDIT(user.id)} className={stylesTable.editBtn}>
                    Редагувати
                  </Link>
                  <button onClick={() => handleDelete(user.id, user.username)} className={stylesTable.deleteBtn}>
                    Видалити
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export default UsersTable;
