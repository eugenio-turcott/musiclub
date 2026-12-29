import React from 'react';
import { AdminPage } from '../../views/AdminPage';

export const metadata = {
  title: 'Panel de Administración',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminRoutePage({searchParams}) {
  const {tab} = await searchParams;
  const activeTab = ['seasons','catalog','reviews','users'].includes(tab)?tab:'pool';
  return <AdminPage initialTab={activeTab}/>;
}
