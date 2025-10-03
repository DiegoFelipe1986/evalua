import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type StudentDocument = Student & Document;

@Schema({ timestamps: true })
export class Student {
  @Prop({ required: true, maxlength: 50 })
  firstName: string;

  @Prop({ required: true, maxlength: 50 })
  lastName: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ maxlength: 50 })
  phone?: string;

  @Prop({ type: Date })
  dateOfBirth?: Date;

  @Prop({ type: Types.ObjectId, ref: 'Course', required: true })
  course: Types.ObjectId;

  createdAt?: Date;
  updatedAt?: Date;
}

export const StudentSchema = SchemaFactory.createForClass(Student);

// Índices para optimizar consultas frecuentes
StudentSchema.index({ email: 1 }); // Búsqueda por email (ya es único)
StudentSchema.index({ course: 1 }); // Consultas por curso
StudentSchema.index({ createdAt: -1 }); // Ordenamiento por fecha de creación
StudentSchema.index({ firstName: 1, lastName: 1 }); // Búsqueda por nombre completo
StudentSchema.index({ firstName: 'text', lastName: 'text', email: 'text' }); // Búsqueda de texto completo