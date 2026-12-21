"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { PatternFormat } from "react-number-format";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";

import { isValidCpf } from "../../menu/helpers/cpf";
import { identifyCustomer } from "../actions/identify-customer";

const CpfForm = ({ slug }: { slug: string }) => {
  const router = useRouter();
  const [cpf, setCpf] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidCpf(cpf)) {
      setError("CPF inválido.");
      return;
    }
    startTransition(async () => {
      const result = await identifyCustomer(slug, cpf);
      if (result?.error) setError(result.error);
    });
  };

  return (
    <Drawer open onOpenChange={(open) => !open && router.back()}>
      <DrawerContent>
        <form onSubmit={handleSubmit}>
          <DrawerHeader>
            <DrawerTitle>Visualizar pedidos</DrawerTitle>
            <DrawerDescription>
              Insira seu CPF abaixo para visualizar seus pedidos.
            </DrawerDescription>
          </DrawerHeader>
          <div className="px-4">
            <PatternFormat
              placeholder="Digite seu CPF..."
              format="###.###.###-##"
              customInput={Input}
              inputMode="numeric"
              value={cpf}
              onValueChange={(v) => {
                setCpf(v.formattedValue);
                setError("");
              }}
            />
            {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
          </div>
          <DrawerFooter>
            <Button
              type="submit"
              variant="destructive"
              className="w-full rounded-full"
              disabled={isPending}
            >
              Confirmar
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full rounded-full"
              onClick={() => router.back()}
            >
              Cancelar
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
};

export default CpfForm;
