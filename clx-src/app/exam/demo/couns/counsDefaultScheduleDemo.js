/************************************************
 * @파일명 : counsWorkScheduleDemo.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 3. 14. 오후 5:15:47
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
  
}

/*
 * 사용자 정의 컨트롤에서 insert-click 이벤트 발생 시 호출.
 * 등록버튼 클릭 이벤트(날짜 컨텐츠 좌측 상단)
 */
function onCounsworkscheduler1InsertClick(/* cpr.events.CAppEvent */ e){
    /** 
     * @type udc.couns.counsWorkScheduler
     */
    var counsworkscheduler1 = e.control;
    
    alert(e.userData["date"]);
  
}


/*
 * 사용자 정의 컨트롤에서 day-click 이벤트 발생 시 호출.
 * 날짜버튼 클릭 이벤트(날짜 컨텐츠 우측 상단)
 */
function onCounsworkscheduler1DayClick(/* cpr.events.CAppEvent */ e){
    /** 
     * @type udc.couns.counsWorkScheduler
     */
    var counsworkscheduler1 = e.control;
    
    alert(e.userData["date"]);
}


/*
 * 사용자 정의 컨트롤에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭 이벤트(상담사, 상담시간)
 */
function onCounsworkscheduler1ItemClick(/* cpr.events.CAppEvent */ e){
    /** 
     * @type udc.couns.counsWorkScheduler
     */
    var counsworkscheduler1 = e.control;
    
    console.log(e.userData);
}

