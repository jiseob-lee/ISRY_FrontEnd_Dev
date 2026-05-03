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

/**
 * 목록 데이터 조회 서브미션 호출
 */
function doList() {
    
    var voDsList = app.lookup("dsList")
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        
        if (voDsList.getRowCount() == 0) {
            voDsList.insertRow(0);
        }
        
        app.lookup("cmnsinglefileupload1").getFiles();
        app.lookup("grpData").redraw();
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    var voInitValue = app.getHostProperty("initValue");
    var dmParam = app.lookup("dmParam");
    
    if (voInitValue) {
        
        // 추후 작업시 증빙서류를 서버에서 조회해와야하기 때문에 PK값으로 재조회가 필요함
        // 현재는 시연단계로 화면에서 올려준 데이터를 셋팅함
        
        /**@type String*/
        var vsDate = voInitValue["date"];
        if (voInitValue["day"])
            var vsTitle = vsDate.substr(0, 4) + "년 " + vsDate.substr(4, 2) + "월 " + vsDate.substr(6, 2) + "일(" + voInitValue["day"] + ")";
        else {
            var vsTitle = vsDate.substr(0, 4) + "년 " + vsDate.substr(4, 2) + "월 " + vsDate.substr(6, 2) + "일";
            app.lookup("btnSave").visible = true;
            app.lookup("cmnsinglefileupload1").readOnly = false;
        }
        app.lookup("comFormTitle1").title = vsTitle;
        
        app.lookup("opt4").value = voInitValue["name"];
        app.lookup("opt5").value = voInitValue["label"];
        app.lookup("opt6").value = voInitValue["reasonNm"];
        
        dmParam.setValue("SRVC_PVSN_NO", voInitValue["SRVC_PVSN_NO"]);
        dmParam.setValue("CASE_MNG_NO", voInitValue["CASE_MNG_NO"]);
        dmParam.setValue("CASE_MNG_ODRNO", voInitValue["CASE_MNG_ODRNO"]);
        dmParam.setValue("RESRCE_NO", voInitValue["RESRCE_NO"]);
        dmParam.setValue("PTCPTN_YMD", vsDate);
        
        doList();
    }
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e) {
    
    var fileInfo = app.lookup("cmnsinglefileupload1").getAllFileDataInfo();
    app.close(fileInfo);
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    app.lookup("cmnsinglefileupload1").send(function(){});
}
