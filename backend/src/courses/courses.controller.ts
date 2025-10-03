import { Controller, Get, Post, Body, Patch, Param, Delete, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from '../dto/create-course.dto';
import { UpdateCourseDto } from '../dto/update-course.dto';

@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createCourseDto: CreateCourseDto) {
    return this.coursesService.create(createCourseDto);
  }

  @Get()
  findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('search') search?: string
  ) {
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    return this.coursesService.findAll(pageNum, limitNum, search);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.coursesService.findOne(id);
  }

  @Get(':id/diversity')
  getDiversityStats(@Param('id') id: string) {
    return this.coursesService.getDiversityStats(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCourseDto: UpdateCourseDto) {
    return this.coursesService.update(id, updateCourseDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.coursesService.remove(id);
  }

  @Post(':id/students/:studentId')
  @HttpCode(HttpStatus.OK)
  addStudentToCourse(
    @Param('id') courseId: string,
    @Param('studentId') studentId: string
  ) {
    return this.coursesService.addStudentToCourse(courseId, studentId);
  }

  @Delete(':id/students/:studentId')
  @HttpCode(HttpStatus.OK)
  removeStudentFromCourse(
    @Param('id') courseId: string,
    @Param('studentId') studentId: string
  ) {
    return this.coursesService.removeStudentFromCourse(courseId, studentId);
  }
}
