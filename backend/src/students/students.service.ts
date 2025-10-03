import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Student, StudentDocument } from '../entities/student.entity';
import { Course, CourseDocument } from '../entities/course.entity';
import { CreateStudentDto } from '../dto/create-student.dto';
import { UpdateStudentDto } from '../dto/update-student.dto';

@Injectable()
export class StudentsService {
  constructor(
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
    @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
  ) {}

  async create(createStudentDto: CreateStudentDto): Promise<Student> {
    // Verificar si ya existe un estudiante con el mismo email
    const existingStudent = await this.studentModel.findOne({
      email: createStudentDto.email
    });

    if (existingStudent) {
      throw new BadRequestException('Ya existe un estudiante con este email');
    }

    // Verificar que el curso existe
    const course = await this.courseModel.findById(createStudentDto.course);
    if (!course) {
      throw new BadRequestException('El curso especificado no existe');
    }

    // Verificar si el curso está lleno
    const courseWithStudents = await this.courseModel.findById(createStudentDto.course).populate('students');
    if (courseWithStudents && courseWithStudents.students.length >= course.maxStudents) {
      throw new BadRequestException(
        `El curso está lleno. Máximo ${course.maxStudents} estudiantes.`
      );
    }

    const student = new this.studentModel({
      ...createStudentDto,
      dateOfBirth: createStudentDto.dateOfBirth ? new Date(createStudentDto.dateOfBirth) : undefined
    });

    const savedStudent = await student.save();

    // Agregar el estudiante al curso
    await this.courseModel.findByIdAndUpdate(
      createStudentDto.course,
      { $push: { students: savedStudent._id } }
    );

    return savedStudent;
  }

  async findAll(): Promise<Student[]> {
    return await this.studentModel.find().populate('course').sort({ createdAt: -1 });
  }

  async findByCourse(courseId: string): Promise<Student[]> {
    return await this.studentModel.find({ course: courseId }).sort({ createdAt: -1 });
  }

  async findOne(id: string): Promise<Student> {
    const student = await this.studentModel.findById(id).populate('course');

    if (!student) {
      throw new NotFoundException(`Estudiante con ID ${id} no encontrado`);
    }

    return student;
  }

  async update(id: string, updateStudentDto: UpdateStudentDto): Promise<Student> {
    const student = await this.findOne(id);

    // Si se está actualizando el email, verificar que no exista otro estudiante con el mismo email
    if (updateStudentDto.email && updateStudentDto.email !== student.email) {
      const existingStudent = await this.studentModel.findOne({
        email: updateStudentDto.email
      });

      if (existingStudent) {
        throw new BadRequestException('Ya existe un estudiante con este email');
      }
    }

    // Si se está cambiando el curso, verificar que el nuevo curso no esté lleno
    if (updateStudentDto.course && updateStudentDto.course !== student.course.toString()) {
      const course = await this.courseModel.findById(updateStudentDto.course).populate('students');
      if (!course) {
        throw new BadRequestException('El curso especificado no existe');
      }

      if (course.students.length >= course.maxStudents) {
        throw new BadRequestException(
          `El curso está lleno. Máximo ${course.maxStudents} estudiantes.`
        );
      }

      // Remover el estudiante del curso anterior
      await this.courseModel.findByIdAndUpdate(
        student.course,
        { $pull: { students: id } }
      );

      // Agregar el estudiante al nuevo curso
      await this.courseModel.findByIdAndUpdate(
        updateStudentDto.course,
        { $push: { students: id } }
      );
    }

    const updatedStudent = await this.studentModel.findByIdAndUpdate(
      id,
      {
        ...updateStudentDto,
        dateOfBirth: updateStudentDto.dateOfBirth ? new Date(updateStudentDto.dateOfBirth) : student.dateOfBirth
      },
      { new: true }
    ).populate('course');
    
    if (!updatedStudent) {
      throw new NotFoundException(`Estudiante con ID ${id} no encontrado`);
    }
    
    return updatedStudent;
  }

  async remove(id: string): Promise<void> {
    const student = await this.findOne(id);
    
    // Remover el estudiante del curso
    await this.courseModel.findByIdAndUpdate(
      student.course,
      { $pull: { students: id } }
    );

    await this.studentModel.findByIdAndDelete(id);
  }

  async getStudentsByCourse(courseId: string): Promise<Student[]> {
    return await this.studentModel.find({ course: courseId }).sort({ createdAt: -1 });
  }

  async getStudentCountByCourse(courseId: string): Promise<number> {
    return await this.studentModel.countDocuments({ course: courseId });
  }
}