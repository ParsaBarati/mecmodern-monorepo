'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styled from 'styled-components';
import api from '../../services/api';

const SidebarContainer = styled.aside<{ $isOpen: boolean }>`
  position: fixed;
  top: 0;
  right: 0;
  width: 250px;
  height: 100vh;
  background: #2c3e50;
  color: white;
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
  transform: ${props => props.$isOpen ? 'translateX(0)' : 'translateX(100%)'};
  transition: transform 0.3s ease;
  z-index: 1000;
  overflow-y: auto;
  direction: rtl !important;
  text-align: right !important;

  @media (min-width: 769px) {
    transform: translateX(0);
  }
`;

const SidebarHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid #34495e;
`;

const Logo = styled.h2`
  margin: 0;
  font-size: 1.2rem;
  font-weight: 600;
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
`;

const Navigation = styled.nav`
  padding: 20px 0;
`;

const NavList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

const NavItem = styled.li`
  margin: 0;
`;

const NavLinkWrapper = styled.div<{ $isActive: boolean }>`
  display: flex;
  align-items: center;
  padding: 12px 20px;
  color: ${props => props.$isActive ? '#3498db' : '#ecf0f1'};
  text-decoration: none;
  transition: all 0.3s ease;
  background: ${props => props.$isActive ? '#34495e' : 'transparent'};
  border-left: ${props => props.$isActive ? '3px solid #3498db' : '3px solid transparent'};
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
  cursor: pointer;

  &:hover {
    background: #34495e;
    color: #3498db;
  }

  a {
    color: inherit;
    text-decoration: none;
    display: flex;
    align-items: center;
    width: 100%;
  }
`;

const NavIcon = styled.span`
  margin-right: 10px;
  font-size: 1.2rem;
`;

const Overlay = styled.div<{ $isOpen: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  display: ${props => props.$isOpen ? 'block' : 'none'};

  @media (min-width: 769px) {
    display: none;
  }
`;

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    fetchCategories();
  }, [pathname]); // Refetch when route changes

  const fetchCategories = async () => {
    try {
      const response = await api.get('/api/admin/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  // Static menu items
  const staticMenuItems = [
    { path: '/admin', icon: '📊', label: 'داشبورد' },
    { path: '/admin/inquiries', icon: '📋', label: 'استعلام‌ها' },
  ];

  // Dynamic category menu items
  const categoryMenuItems = categories.map(category => ({
    path: `/admin/category/${category.id}`,
    icon: '📦',
    label: category.name,
  }));

  // Bottom static items
  const bottomMenuItems = [
    { path: '/admin/components', icon: '🧩', label: 'مولفه‌ها' },
    { path: '/admin/formulas', icon: '🔣', label: 'فرمول‌ها' },
    { path: '/admin/users', icon: '👥', label: 'کاربران' },
    { path: '/admin/categories', icon: '📂', label: 'دسته‌بندی‌ها' },
  ];

  const menuItems = [...staticMenuItems, ...categoryMenuItems, ...bottomMenuItems];

  return (
    <>
      <Overlay $isOpen={isOpen} onClick={onClose} />
      <SidebarContainer $isOpen={isOpen}>
        <SidebarHeader>
          <Logo>مدیریت آسانسور</Logo>
        </SidebarHeader>
        
        <Navigation>
          <NavList>
            {menuItems.map((item) => (
              <NavItem key={item.path}>
                <NavLinkWrapper
                  $isActive={pathname === item.path}
                  onClick={onClose}
                >
                  <Link href={item.path}>
                    <NavIcon>{item.icon}</NavIcon>
                    {item.label}
                  </Link>
                </NavLinkWrapper>
              </NavItem>
            ))}
          </NavList>
        </Navigation>
      </SidebarContainer>
    </>
  );
};

export default Sidebar;
