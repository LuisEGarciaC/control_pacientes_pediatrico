"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Menu, X, User, LogOut } from "lucide-react";
import Nav from "./Nav";
import { useUser } from "@/hooks/useUser";
import { apiFetch } from "@/lib/api";

const ThemeToggle = dynamic(() => import("./ThemeToggle"), { ssr: false });

interface Permiso {
  id: number;
  rol_id: number;
  pagina: string;
  visible: boolean;
}

const navLinks = [
  { href: "/", label: "Inicio" },
  {
    label: "Pacientes",
    href: "/pacientes",
    dropdownId: "pacientes",
    adminOnly: false,
    children: [
      { href: "/pacientes", label: "Lista de pacientes" },
      { href: "/pacientes/nuevo", label: "Nuevo paciente" },
    ],
  },
  {
    label: "Control Consulta",
    dropdownId: "consulta",
    adminOnly: false,
    children: [
      { href: "/pacientes", label: "Paciente control", dropdownId: "paciente-control" },
    ],
  },
  {
    label: "Citas",
    href: "/citas",
    dropdownId: "citas",
    adminOnly: false,
    children: [
      { href: "/citas", label: "Agenda" },
      { href: "/citas/nueva", label: "Nueva cita" },
    ],
  },
  {
    label: "Vacunas",
    href: "/vacunas",
    dropdownId: "vacunas",
    adminOnly: false,
    children: [{ href: "/vacunas", label: "Control de vacunas" }],
  },
  {
    label: "Reportes",
    href: "/reportes",
    dropdownId: "reportes",
    adminOnly: true,
    children: [{ href: "/reportes", label: "Reportes" }],
  },
  {
    label: "Sistemas",
    href: "/usuarios",
    dropdownId: "sistemas",
    adminOnly: true,
    children: [
      { href: "/usuarios", label: "Usuarios", adminOnly: true },
      { href: "/roles", label: "Roles", adminOnly: true },
      { href: "/info-vacunas", label: "Info Vacunas", adminOnly: true },
      { href: "/consultorio", label: "Consultorio", adminOnly: true },
      { href: "/tipo-citas", label: "Tipo Cita", adminOnly: true },
      { href: "/backups", label: "Backups", adminOnly: true },
      { href: "/control-vistas", label: "Control de Vistas", adminOnly: true },
    ],
  },
];

export default function Header() {
	const [mobileOpen, setMobileOpen] = useState(false);
	const [visiblePages, setVisiblePages] = useState<Set<string> | null>(null);
	const { user, isAuthenticated, isLoading, logout } = useUser();
	const isAdmin = user?.rol?.rol_user === "Administrador";

	const rolId = user?.rol?.id_rol;

	const fetchPermissions = useCallback(async () => {
		if (!rolId) return;
		try {
			const data = await apiFetch<Permiso[]>(`/api/control-vista/rol/${rolId}`);
			const visible = new Set(data.filter((p) => p.visible).map((p) => p.pagina));
			setVisiblePages(visible);
		} catch {
			setVisiblePages(null);
		}
	}, [rolId]);

	useEffect(() => {
		if (isAuthenticated && user) {
			// eslint-disable-next-line react-hooks/set-state-in-effect
			fetchPermissions();
		}
	}, [isAuthenticated, user, fetchPermissions]);

	const filterLinksByPermissions = (links: typeof navLinks): typeof navLinks => {
		if (!visiblePages || visiblePages.size === 0) return links;
		return links
			.map((link) => {
				if (link.href && !visiblePages.has(link.href)) return null;
				if (link.children) {
					const filteredChildren = link.children.filter((child) => {
						if (!child.href) return true;
						return visiblePages.has(child.href);
					});
					if (filteredChildren.length === 0) return null;
					return { ...link, children: filteredChildren };
				}
				return link;
			})
			.filter(Boolean) as typeof navLinks;
	};

	const filteredNavLinks = filterLinksByPermissions(navLinks);

	return (
		<header className="sticky top-0 z-50 w-full border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md">
			<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
				<div className="flex h-16 items-center justify-between">
					{/* Logo */}
					<Link href="/" className="flex items-center gap-2 shrink-0">
						<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white font-bold text-sm">
							CP
						</div>
						<span className="text-lg font-semibold text-gray-900 dark:text-white hidden sm:block">
							Control Pacientes
						</span>
					</Link>

					{/* Desktop nav */}
					<Nav
						links={filteredNavLinks}
						isAuthenticated={isAuthenticated}
						isAdmin={isAdmin}
					/>

					{/* Right side */}
					<div className="flex items-center gap-3">
						<ThemeToggle />

						{!isLoading && (
							<>
								{isAuthenticated && user ? (
									<div className="hidden sm:flex items-center gap-3 pl-3 border-l border-gray-200 dark:border-gray-700">
										<div className="flex items-center gap-2">
											<div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
												<User className="w-4 h-4" />
											</div>
											<div className="flex flex-col">
												<span className="text-sm font-medium text-gray-900 dark:text-white leading-tight">
													{user.nombre} {user.apellido}
												</span>
												<span className="text-xs text-gray-500 dark:text-gray-400 leading-tight">
													{user.rol?.rol_user ?? "Sin rol"}
												</span>
											</div>
										</div>
										<button
											onClick={logout}
											className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-red-600 dark:hover:text-red-400 transition-colors"
											aria-label="Cerrar sesión"
										>
											<LogOut className="w-4 h-4" />
										</button>
									</div>
								) : (
									<div className="hidden sm:flex items-center gap-2">
										<Link
											href="/login"
											className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
										>
											Iniciar sesión
										</Link>
										<Link
											href="/register"
											className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
										>
											Registrarse
										</Link>
									</div>
								)}
							</>
						)}

						{/* Mobile hamburger */}
						<button
							onClick={() => setMobileOpen(!mobileOpen)}
							className="md:hidden p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
							aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
						>
							{mobileOpen ? (
								<X className="w-5 h-5" />
							) : (
								<Menu className="w-5 h-5" />
							)}
						</button>
					</div>
				</div>
			</div>

			{/* Mobile menu */}
			{mobileOpen && (
				<div className="md:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
					<div className="px-4 py-3 space-y-1">
						<Nav
							links={filteredNavLinks}
							isAuthenticated={isAuthenticated}
							isAdmin={isAdmin}
							variant="mobile"
							onLinkClick={() => setMobileOpen(false)}
						/>

						{!isLoading && (
							<>
								{isAuthenticated && user ? (
									<div className="border-t border-gray-200 dark:border-gray-800 mt-2 pt-3 space-y-2">
										<div className="flex items-center gap-3 px-4">
											<div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
												<User className="w-4 h-4" />
											</div>
											<div className="flex flex-col">
												<span className="text-sm font-medium text-gray-900 dark:text-white leading-tight">
													{user.nombre} {user.apellido}
												</span>
												<span className="text-xs text-gray-500 dark:text-gray-400 leading-tight">
													{user.rol?.rol_user ?? "Sin rol"}
												</span>
											</div>
										</div>
										<button
											onClick={() => {
												logout();
												setMobileOpen(false);
											}}
											className="flex items-center gap-2 w-full px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
										>
											<LogOut className="w-4 h-4" />
											Cerrar sesión
										</button>
									</div>
								) : (
									<div className="border-t border-gray-200 dark:border-gray-800 mt-2 pt-3 flex flex-col gap-2 px-4">
										<Link
											href="/login"
											onClick={() => setMobileOpen(false)}
											className="px-4 py-2 text-sm font-medium text-center text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
										>
											Iniciar sesión
										</Link>
										<Link
											href="/register"
											onClick={() => setMobileOpen(false)}
											className="px-4 py-2 text-sm font-medium text-center bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
										>
											Registrarse
										</Link>
									</div>
								)}
							</>
						)}
					</div>
				</div>
			)}
		</header>
	);
}
