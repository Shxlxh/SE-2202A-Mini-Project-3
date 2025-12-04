class Assignment{//assignment class
    #grade = null;//private grade property

    constructor(assignmentName){//assignment name and status properties
        this.assignmentName = assignmentName;
        this.status =  "released";
    }

    setGrade(grade){
        this.#grade = grade;
        if (grade>50){//checks if pass or fail
            this.status = "pass";
        }else{
            this.status = "fail";
        }
        return this.status;
    }
    getGrade(){
        return this.#grade;
    }
}

class Observer{//observer class
    notify(studentName, assignmentName, status){
        console.log(`Observer → ${studentName}, ${assignmentName} ${status}`);
    }
}

class Student{//student class
    constructor(fullName, email, observer){//all properties
        this.fullName = fullName;
        this.email = email;
        this.assignmentStatuses = [];
        this.overallGrade = null;
        this.observer = observer;
        this.workingTimers = {};
    }
    //student methods
    //I used ai assistance to help create the logic for the startWorking and submitAssignment methods
    setFullName(name){
        this.fullName = name;
    }
    setEmail(email){
        this.email = email;
    }
    findAssignment(assignmentName){
    return this.assignmentStatuses.find(a => a.assignmentName === assignmentName);
    }

    getAssignmentStatus(assignmentName){
    const assignment = this.findAssignment(assignmentName);
    if (!assignment) {
      return "Not assigned";
    }
    if (assignment.status === "pass" || assignment.status === "fail"){
        return assignment.status.charAt(0).toUpperCase() + assignment.status.slice(1);
        
    }
    return assignment.status;
    }

    updateAssignmentStatus(assignmentName, grade){
    let assignment = this.findAssignment(assignmentName);
    if (!assignment){
      assignment = new Assignment(assignmentName);
      this.assignmentStatuses.push(assignment);
      this.observer.notify(this.fullName, assignmentName, assignment.status);
    }
    if (typeof grade !== null && grade !== undefined){
      assignment.setGrade(grade);
      this.clearworkingTimers(assignmentName);
      this.observer.notify(this.fullName, assignmentName, assignment.status);
    }
    return assignment;
    }

    clearworkingTimers(assignmentName){
    if (this.workingTimers[assignmentName]){
        clearTimeout(this.workingTimers[assignmentName]);
        delete this.workingTimers[assignmentName];
        }
    }

    startWorking(assignmentName){
        this.clearworkingTimers(assignmentName);
        const assignment = this.updateAssignmentStatus(assignmentName);
        assignment.status = "working";
        this.observer.notify(this.fullName, assignmentName, "is working on");
        
        return new Promise((resolve) => {
            this.workingTimers[assignmentName] = setTimeout(() => {
                if (assignment.status === "working"){
                    this.submitAssignment(assignmentName);
                }
                resolve();
            }, 500);
        });
    }

    submitAssignment(assignmentName){
    const assignment = this.assignmentStatuses.find(a => a.assignmentName === assignmentName);
        if (!assignment || assignment.status === "pass" || assignment.status === "fail"){
            return;
        }
        if (this.workingTimers[assignmentName]){
            clearTimeout(this.workingTimers[assignmentName]);
            delete this.workingTimers[assignmentName];
        }
        
        assignment.status = "submitted";
        this.observer.notify(this.fullName, assignmentName, "has submitted");
        
        setTimeout(() => {
            const grade = Math.floor(Math.random() * 101); 
            this.updateAssignmentStatus(assignmentName, grade);
            
            this.updateOverallGrade();
        }, 500);
    }

    updateOverallGrade(){
        const gradedAssignments = this.assignmentStatuses.filter(a => a.status === "pass" || a.status === "fail");
        
        if (gradedAssignments.length === 0){
            this.overallGrade = null;
            return;
        }
        
        const total = gradedAssignments.reduce((sum, assignment) => {
            return sum + assignment.getGrade();
        }, 0);
        
        this.overallGrade = Math.round(total/gradedAssignments.length);
    }

    getGrade(){
        return this.overallGrade;
    }
}

class ClassList{//classlist class
    
    constructor(observer){
        this.students = [];
        this.observer = observer;
    }
    //classlist methods
    //I used AI to help with the logic for releaseAssignmentsParallel and send reminder methods
    addStudent(student){
        this.students.push(student);
        console.log(student.fullName + "was added to the classlist.");
    }
    removeStudent(studentName){
        const index = this.students.findIndex(s => s.fullName === studentName);
        if (index !== -1){
            this.students.splice(index, 1);
        }
    }

    findStudentByName(studentName){
        return this.students.find(s => s.fullName === studentName);
    }

    findOutstandingAssignments(assignmentName = null){
        const outstandingStudents = [];

        for (const student of this.students) {
            if (assignmentName) {
                const assignment = student.assignmentStatuses.find(a => a.assignmentName === assignmentName);
                if (assignment && assignment.status !== "submitted" && assignment.status !== "pass" && assignment.status !== "fail"){
                    outstandingStudents.push(student.fullName);
                }
            } else {
                const hasOutstanding = student.assignmentStatuses.some(a => 
                    a.status !== "submitted" && a.status !== "pass" && a.status !== "fail"
                );
                if (hasOutstanding){
                    outstandingStudents.push(student.fullName);
                }
            }
        }
    return outstandingStudents;
    }
    releaseAssignmentsParallel(assignmentNames){
        const promises = [];
        for (const student of this.students){
            for (const assignmentName of assignmentNames){
                promises.push(new Promise(resolve => {
                    setTimeout(() => {
                        student.updateAssignmentStatus(assignmentName);
                        resolve();
                    }, 0);
                }));
            }
        }
        return Promise.all(promises);
    }

    sendReminder(assignmentName){
        const outstandingStudents = this.findOutstandingAssignments(assignmentName);
        
        for (const studentName of outstandingStudents){
            const student = this.findStudentByName(studentName);
            if (student) {
                const assignment = student.assignmentStatuses.find(a => a.assignmentName === assignmentName);
                if (assignment){
                    assignment.status = "final reminder";
                    student.observer.notify(studentName, assignmentName, "final reminder for");
                
                    student.submitAssignment(assignmentName);
                }
            }
        }
    }
}

// === Example Usage ===
const observer = new Observer();
const classList = new ClassList(observer);

const s1 = new Student("Alice Smith", "alice@example.com", observer);
const s2 = new Student("Bob Jones", "bob@example.com", observer);

classList.addStudent(s1);
classList.addStudent(s2);

//an example of calling startWorking and sending reminders
//timing could vary in other tests!
classList.releaseAssignmentsParallel(["A1", "A2"]).then(() => {
  s1.startWorking("A1");
  s2.startWorking("A2");

  setTimeout(() => classList.sendReminder("A1"), 200);
});