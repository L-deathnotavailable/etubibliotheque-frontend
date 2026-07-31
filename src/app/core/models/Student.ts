export interface StudentRequest {
  firstName: string;
  lastName: string;
  email: string;
  birthDate: string;
}

export interface Student extends StudentRequest {
  id: number;
  createdAt: string;
  updatedAt: string;
}
