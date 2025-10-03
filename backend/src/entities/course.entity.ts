import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CourseDocument = Course & Document;

@Schema({ timestamps: true })
export class Course {
  @Prop({ required: true, maxlength: 100 })
  name: string;

  @Prop({ required: true, unique: true, maxlength: 20 })
  code: string;

  @Prop({ maxlength: 1000 })
  description?: string;

  @Prop({ required: true, min: 1 })
  maxStudents: number;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Student' }], default: [] })
  students: Types.ObjectId[];

  createdAt?: Date;
  updatedAt?: Date;

  // Método para calcular el índice de diversidad
  calculateDiversityIndex(students?: any[]): number {
    const studentsList = students || this.students;
    if (!studentsList || studentsList.length === 0) {
      return 0;
    }

    // Extraer dominios únicos de los emails
    const domains = studentsList.map(student => {
      const email = student.email.toLowerCase();
      return email.substring(email.indexOf('@') + 1);
    });

    const uniqueDomains = [...new Set(domains)];
    const totalStudents = studentsList.length;
    const uniqueDomainCount = uniqueDomains.length;

    // Índice de diversidad: relación entre dominios únicos y total de estudiantes
    // Fórmula: (dominios únicos / total estudiantes) * 100
    // Máximo: 100% (cada estudiante tiene un dominio diferente)
    const diversityIndex = (uniqueDomainCount / totalStudents) * 100;
    
    return Math.round(diversityIndex * 100) / 100; // Redondear a 2 decimales
  }

  // Método para obtener estadísticas de diversidad
  getDiversityStats(students?: any[]): {
    totalStudents: number;
    uniqueDomains: number;
    diversityIndex: number;
    domainDistribution: Record<string, number>;
  } {
    const studentsList = students || this.students;
    if (!studentsList || studentsList.length === 0) {
      return {
        totalStudents: 0,
        uniqueDomains: 0,
        diversityIndex: 0,
        domainDistribution: {}
      };
    }

    const domains = studentsList.map(student => {
      const email = student.email.toLowerCase();
      return email.substring(email.indexOf('@') + 1);
    });

    const uniqueDomains = [...new Set(domains)];
    const domainDistribution: Record<string, number> = {};
    
    domains.forEach(domain => {
      domainDistribution[domain] = (domainDistribution[domain] || 0) + 1;
    });

    return {
      totalStudents: studentsList.length,
      uniqueDomains: uniqueDomains.length,
      diversityIndex: this.calculateDiversityIndex(studentsList as any),
      domainDistribution
    };
  }
}

export const CourseSchema = SchemaFactory.createForClass(Course);

// Índices para optimizar consultas frecuentes
CourseSchema.index({ name: 1 }); // Búsqueda por nombre
CourseSchema.index({ code: 1 }); // Búsqueda por código (ya es único)
CourseSchema.index({ createdAt: -1 }); // Ordenamiento por fecha de creación
CourseSchema.index({ students: 1 }); // Consultas por estudiantes
CourseSchema.index({ name: 'text', code: 'text', description: 'text' }); // Búsqueda de texto completo