/************************************************
 * @파일명 : JoinGiveBackReason.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 3. 9. 오후 8:47:49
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
    
    //유효성 체크 
//    if (!util.validate(app, "grpData")) return false;
//    
//    var sRjctCn = app.lookup("ipbRjctCsCn").value;
//    
//    if(sRjctCn == "") {
//        util.Msg.alert(app, "반려사유를 입력해주십시요.");
//        return false;
//    }
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
//    
//    // 그리드 내 컬럼 유효성 체크
//    if (!util.validate(app, "grdId")) return false;
    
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
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
    // 버튼권한 처리
//    util.Auth.setBtnUseAuth(app, ["btnSave"], null, null, null);       
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    app.lookup("cmbAprvSttsSwCd").selectItem(0); 
    
    if (voInitValue) {
        
        /* 2023-04-07 자원제공기관승인을 체크 가능하게 하여 다중승인으로 승인 및 반려가 가능하도록 변경요청*/
        var dmGiveBack = app.lookup("dmGiveBack");
        for(var i = 0 ; i < voInitValue.length; i++){
            var rowData = {};
            
            rowData.INST_NO      = voInitValue[i]['INST_NO'];
            rowData.INST_NM      = voInitValue[i]['INST_NM'];
            rowData.FRST_RGTR_NM = voInitValue[i]['FRST_RGTR_NM'];
            
            app.lookup("dsGiveBack").insertRowData(i, false, rowData);
            
            if(i == 0){
                dmGiveBack.setValue("INST_NM"     , rowData.INST_NM);
                dmGiveBack.setValue("FRST_RGTR_NM", rowData.FRST_RGTR_NM);     
                
                if(voInitValue.length > 1){
                    dmGiveBack.setValue("INST_NM"     , (rowData.INST_NM + "외 " + (voInitValue.length - 1) + "개 기관"));
                }
                           
            }
        }
        util.Control.redraw(app, ["grpData"]);
    
    }
}

/*
 * "반려" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
	var btnSave = e.control;
    
    var sRjctCn = app.lookup("ipbRjctCsCn").value;
    
    var dmGiveBack = app.lookup("dmGiveBack");
    dmGiveBack.setValue("RJCT_CS_CN", sRjctCn);
    
    var dsGiveBack = app.lookup("dsGiveBack");
    for(var i=0; i < dsGiveBack.getRowCount(); i++){
        dsGiveBack.setValue(i, "RJCT_CS_CN", dmGiveBack.getValue("RJCT_CS_CN"));
    }
    
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            var psMsgId = "반려 처리되었습니다.";
        
            util.Msg.alert(app, psMsgId);
            app.close("back");
        }
    });
}

/*
 * "취소" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick2(e){
    var btnClose = e.control;
    
    app.close();
}
