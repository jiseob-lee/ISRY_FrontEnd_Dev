/************************************************
 * @파일명 : linkOutsdRcptPrcsInsertPop.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 5. 17. 오후 6:15:30
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    var linkType    = voInitValue["LINK_TYPE_SE_CD"];
    if(linkType == "06"){
        app.lookup("comFormTitle1").title = "접수미처리 정보 등록";
        app.lookup("opt1").value = "※ 저장 시 접수미처리 됩니다.";
        app.lookup("opt2").value = "접수미처리구분";
        app.lookup("opt3").value = "접수미처리기타";
        util.Control.redraw(app, "grpData");
    }
    
    app.lookup("dmSrvcPvsnRcpt").setValue("UNT_TASKWK_SE_CD", untTaskwk);
    if(voInitValue){
        util.Submit.send(app, "subOnload", function(pbSuccess){
            if(pbSuccess){
                
            }
        });
       
    }
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    app.close();
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var cmb1 = app.lookup("cmb1").value; // 반려사유
    var dti1 = app.lookup("ipb1").value; // 반려사유 기타
    
    if(ValueUtil.isNull(cmb1)){
         util.Msg.alert(app, "반려사유를 선택하시기 바랍니다.");
         return;
    }
    if(cmb1 == "99"){
        if(ValueUtil.isNull(dti1)){
            util.Msg.alert(app, "반려사유기타를 입력하시기 바랍니다.");
            return;
        }
    }
    var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
    
    app.getHost().returnValue = dmSrvcPvsnRcpt;
    app.close();        
    
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb9SelectionChange(e){
    var cmb9 = e.control;
    if(cmb9.value == "99"){
        app.lookup("ipb1").enabled = true;
    } else {
        app.lookup("ipb1").value = "";
        app.lookup("ipb1").enabled = false;
    }
}
