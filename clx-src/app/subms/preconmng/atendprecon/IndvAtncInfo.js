/************************************************
 * @파일명 : ijuMngAttendancePop2.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2022. 4. 27. 오후 5:34:33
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
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            console.log(app.lookup("dsList").getRowDataRanged());
            util.Control.redraw(app, "grpData");
        }
    });
}

// 표현식에서 사용할 수 있는 사용자 정의 함수를 등록합니다.
cpr.expression.ExpressionEngine.INSTANCE.registerFunction("getRate", function(data) {
    
    if (ValueUtil.isNull(data)) return data;
    
    var vsData = data;
    var returnVal;
    var vaData = data.split("/");
    var vsRate = "(0%)";
    if (vaData[1] != 0)
        vsRate = "(" + ((vaData[0] / vaData[1]) * 100).toFixed(2) + "%)";
    returnVal = data + "\n" + vsRate;
    return returnVal;
});

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var voInitValue = app.getHostProperty("initValue");
    var dmSearch = app.lookup("dmSearch");
    
    if (voInitValue) {
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
        
        dmSearch.setValue("SRVC_PVSN_NO", voInitValue["SRVC_PVSN_NO"]);
        dmSearch.setValue("CASE_MNG_NO", voInitValue["CASE_MNG_NO"]);
        dmSearch.setValue("CASE_MNG_ODRNO", voInitValue["CASE_MNG_ODRNO"]);
        dmSearch.setValue("RESRCE_NO", voInitValue["RESRCE_NO"]);
        
        doList();
        util.Control.redraw(app, "grpData");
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

/*
 * 텍스트 에리어에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onTxa1ValueChange(e){
    var txa1 = e.control;
    app.lookup("dsList").setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
}
