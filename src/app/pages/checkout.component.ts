import { Component, signal } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";

import { mockCourseAccess, MockCourseAccess } from "../core/mock-course-access";
import { ICETRAN_TEST_COURSE } from "../data/icetran-test-course";
import { StudentEnrollment } from "../models/enrollment.model";

type CheckoutStep = "cadastro" | "venda" | "sucesso";

const CATEGORIES = ["A", "B", "AB", "C", "D", "E", "AC", "AD", "AE"];

function digits(value: string): string {
  return value.replace(/\D/g, "");
}

function validCpf(value: string): boolean {
  const cpf = digits(value);
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
  for (let size = 9; size <= 10; size++) {
    let sum = 0;
    for (let i = 0; i < size; i++) sum += Number(cpf[i]) * (size + 1 - i);
    const remainder = (sum * 10) % 11;
    const expected = remainder === 10 ? 0 : remainder;
    if (expected !== Number(cpf[size])) return false;
  }
  return true;
}

function validBirth(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value &&
    date.getTime() < Date.now()
  );
}

@Component({
  standalone: true,
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: "./checkout.component.html",
  styleUrl: "./checkout.component.css",
})
export class CheckoutComponent {
  readonly course = ICETRAN_TEST_COURSE;
  readonly categories = CATEGORIES;
  readonly step = signal<CheckoutStep>("cadastro");
  readonly error = signal("");
  readonly access = signal<MockCourseAccess | null>(null);
  consent = false;

  student: StudentEnrollment = {
    fullName: "",
    document: "",
    dateOfBirth: "",
    email: "",
    phone: "",
    cnh: "",
    cnhCategory: "B",
    address: {
      zipCode: "",
      street: "",
      number: "",
      complement: "",
      district: "",
      city: "",
      state: "SC",
    },
  };

  goToSale() {
    if (!this.studentReady()) {
      this.error.set("Confira os dados do aluno antes de continuar.");
      return;
    }
    this.error.set("");
    this.step.set("venda");
  }

  backToCadastro() {
    this.error.set("");
    this.step.set("cadastro");
  }

  concludeSale() {
    if (!this.studentReady()) {
      this.error.set("Confira os dados do aluno antes de continuar.");
      this.step.set("cadastro");
      return;
    }
    this.access.set(
      mockCourseAccess(this.student.email, this.student.document),
    );
    this.error.set("");
    this.step.set("sucesso");
  }

  private studentReady(): boolean {
    const student = this.student;
    const address = student.address;
    const email = student.email.trim().toLowerCase();
    const state = address.state.trim().toUpperCase();
    const category = student.cnhCategory.trim().toUpperCase();
    return (
      student.fullName.trim().length >= 3 &&
      validCpf(student.document) &&
      validBirth(student.dateOfBirth) &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
      /^\d{10,13}$/.test(digits(student.phone)) &&
      /^\d{9,12}$/.test(digits(student.cnh)) &&
      CATEGORIES.includes(category) &&
      /^\d{8}$/.test(digits(address.zipCode)) &&
      address.street.trim().length > 0 &&
      address.number.trim().length > 0 &&
      address.district.trim().length > 0 &&
      address.city.trim().length > 0 &&
      /^[A-Za-z]{2}$/.test(state) &&
      this.consent
    );
  }
}
