'use client';

import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      <div className="text-8xl font-bold text-gray-200 dark:text-gray-800 mb-4">
        404
      </div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        Página no encontrada
      </h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8 text-center max-w-md">
        La página que buscas no existe o fue movida a otra ubicación.
      </p>
      <Link
        href="/"
        className="px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
      >
        Volver al inicio
      </Link>
    </div>
  );
}