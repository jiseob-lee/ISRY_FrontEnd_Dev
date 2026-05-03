/************************************************
 * @파일명 : iluMngAttendancePop1.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 4. 12. 오후 1:47:39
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
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    if(voInitValue){
        
        // 추후 작업시 증빙서류를 서버에서 조회해와야하기 때문에 PK값으로 재조회가 필요함
        // 현재는 시연단계로 화면에서 올려준 데이터를 셋팅함
        
        /**@type String*/
        var vsDate = voInitValue["date"];
        var vsTitle = vsDate.substr(0, 4) + "년 " + vsDate.substr(4, 2) + "월 " + vsDate.substr(6, 2) + "일(" + voInitValue["day"] + ")";
        app.lookup("comFormTitle1").title = vsTitle;
        
        app.lookup("opt4").value = voInitValue["name"];
        app.lookup("opt5").value = voInitValue["label"];
        app.lookup("opt6").value = voInitValue["reasonNm"];        
    }
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    app.close();
}
