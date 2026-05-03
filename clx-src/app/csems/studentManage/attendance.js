/************************************************
 * @파일명 : kdream1.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 2. 10. 오후 2:50:00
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
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    // 출석부 피벗 그리드를 그립니다.
    var vcAimsSattend = app.lookup("aimnsattendance1");
    vcAimsSattend.viewStatisTotal = "132T";
    vcAimsSattend.setup();
        
    app.lookup("comGridTitle1").rowCount = vcAimsSattend.getRowCount();
    
}

/*
 * 사용자 정의 컨트롤에서 header-click 이벤트 발생 시 호출.
 * 헤더 아이템 클릭시 발생하는 이벤트(e.userData key : headerDate, headerDay)
 */
function onAimnsattendance1HeaderClick(e){
    var aimnsattendance1 = e.control;
    
    console.log(e.userData.headerDate)
    console.log(e.userData.headerDay);
}
