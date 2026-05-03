/************************************************
 * @파일명 : resrcePvsnSrvcClPop.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2023. 5. 9. 오후 1:15:19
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

/* 공통코드 조회*/
function commonCode(){
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        
    });    
}

/**
 * 하위분류 미선택 후 호출화면으로 돌아가기 위해 선택 누를시 미선택 하위분류 체크 Alert
 */
function comboSelectCheck(){
    
    /* 2022-12-19 공통코드 삭제 or 미지원 저장 불가*/
    var vcCmbList = AppUtil.getComponentList(app, "grpData", "combobox");
    for (var idx = 0; idx < vcCmbList.length; idx++){
        
        var vcCmbId    = vcCmbList[idx].id;
        var vcCmbCtrol = app.lookup(vcCmbId);
        
        var cmbFbl  = vcCmbCtrol.fieldLabel;
        var cmbText = vcCmbCtrol.text;
        
         if(cmbText.indexOf("삭제") > -1 || cmbText.indexOf("미지원") > -1){
             var psTitle = "미지원 코드";
             var psMsgId = cmbFbl + "(" + cmbText + " " + "지원하지 않는 코드입니다." + ")";
             
             util.Msg.alert(app, psMsgId, null, function(){}, psTitle);
             return false;
         }
    }      
    
    var vcGrdFomLot = app.lookup("grpResrcePvsnSrvc").getLayout();      
    var bolInputEtc = vcGrdFomLot.isRowVisible(2);        // 자원제공서비스 입력 input 가시성 여부    
    var vcEctVal    = app.lookup("dmSelectCodes").getValue("SRVC_RESRCE_ETC_NM");
    var dmProbmCodes = app.lookup("dmSelectCodes").getDatas();
    
    // 문제상태및원인 분류 콤보박스
    var vcCmbProbmLv1 = app.lookup("cmbSvcLv1");
    var vcCmbProbmLv2 = app.lookup("cmbSvcLv2");
    var vcCmbProbmLv3 = app.lookup("cmbSvcLv3");
    
    var vcIpbSrvcResrceEtcNm = app.lookup("ipb4");    

    if (vcCmbProbmLv1.enabled == true && vcCmbProbmLv1.value == "" || vcCmbProbmLv1.value == null) {
        util.Msg.alert(app, "자원제공서비스 대분류를 선택 바랍니다.", null, function() {
                util.Control.setFocus(app, "cmbSvcLv1");
        }, "자원제공서비스대분류");
    } else if (vcCmbProbmLv2.enabled == true && vcCmbProbmLv2.value == "" || vcCmbProbmLv2.value == null) {
        util.Msg.alert(app, "자원제공서비스 중분류를 선택 바랍니다.", null, function() {
                util.Control.setFocus(app, "cmbSvcLv2");
        }, "자원제공서비스중분류");
    } else if(vcCmbProbmLv3.enabled == true && vcCmbProbmLv3.value == "" || vcCmbProbmLv3.value == null) {
        util.Msg.alert(app, "자원제공서비스 소분류를 선택 바랍니다.", null, function() {
            util.Control.setFocus(app, "cmbSvcLv3");
        }, "자원제공서비스소분류");
    
    } else if(bolInputEtc && ValueUtil.isNull(vcIpbSrvcResrceEtcNm.value)){
        util.Msg.alert(app, "자원제공서비스 기타내용을 입력 바랍니다.", null, function() {
            util.Control.setFocus(app, vcIpbSrvcResrceEtcNm.id);
        }, "자원제공서비스 기타");             
    } else {
        app.close(dmProbmCodes);
    }
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    commonCode();

    var voInitValue = app.getHostProperty("initValue");
    
//    if(voInitValue){
//        
//        /*
//         * TODO 전달받은 initValue를 처리합니다.
//         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
//         */        
//        util.Control.redraw(app, paCtlId);
//    }
}

/*
 * "전체목록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    var appid       = "app/itgcm/bizcmmns/popup/srvcResrceClPop";
    var headerTitle = "자원제공서비스 분류";

    var width  = 1200;
    var height = 800;

    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
    });      
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv1SelectionChange(e){
    var cmbSvcLv1 = e.control;
    var vaNewSelt = e.newSelection;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;
    var grpLot      = app.lookup("grpResrcePvsnSrvc").getLayout();    
    var vcCmbSvcLv2 = app.lookup("cmbSvcLv2");
    var vcCmbSvcLv3 = app.lookup("cmbSvcLv3");
    var vcInput     = app.lookup("ipb4");
    
    // 대분류 변경시 하위 콤보 초기화
    vcCmbSvcLv2.putValue("");
    vcCmbSvcLv3.putValue("");
    vcInput.clear();
    grpLot.setRowVisible(2, false);
     
    util.Control.setEnable(app, false, "cmbSvcLv2"); 
     
    // 하위 콤보값 존재 할 경우 메세지         
    var dsSrvcResrceMlsfcSeCd = app.lookup("dsSrvcResrceMlsfcSeCd");
    var bFlag = false;

    for(var i=0; i<dsSrvcResrceMlsfcSeCd.getRowCount(); i++) {
        if(dsSrvcResrceMlsfcSeCd.getValue(i, "CMMNS_CD_VALUE").substring(0,2) == vsNewVal) {
            bFlag = true;
            break;            
        }        
    }
    if (bFlag){
        util.Control.setFocus(app, "cmbSvcLv2");
        util.Control.setEnable(app, true, "cmbSvcLv2"); 
//        util.Msg.alert(app, "자원제공서비스 중분류를 선택해 주십시오.");
        return false;
    }  
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv2SelectionChange(e){
    var cmbSvcLv2 = e.control;
    var vaNewSelt = e.newSelection;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;
    var grpLot = app.lookup("grpResrcePvsnSrvc").getLayout();
    var vcCmbSvcLv3 = app.lookup("cmbSvcLv3");
    var vcInput     = app.lookup("ipb4");    
    
    var dsSrvcResrceMlsfcSeCd = app.lookup("dsSrvcResrceMlsfcSeCd");
    var cmb2 = app.lookup("cmbSvcLv2").value;
    vcCmbSvcLv3.putValue("");
    vcInput.clear();
    grpLot.setRowVisible(2, false);    

    // 하위 콤보값 존재 할 경우 메세지         
    var dsSrvcResrceSclasSeCd = app.lookup("dsSrvcResrceSclasSeCd"); 
    var bFlag = false;
    
    util.Control.setEnable(app, false, "cmbSvcLv3"); 

    for(var i=0; i<dsSrvcResrceSclasSeCd.getRowCount(); i++) {
        if(dsSrvcResrceSclasSeCd.getValue(i, "CMMNS_CD_VALUE").substring(0,4) == vsNewVal) {
            bFlag = true;
            break;            
        }        
    }

    if (bFlag){
        util.Control.setFocus(app, "cmbSvcLv3");
        util.Control.setEnable(app, true, "cmbSvcLv3"); 
//        util.Msg.alert(app, "자원제공서비스 소분류를 선택해 주십시오.");
        return false;
    }
    
    // 2022.11.07 자원제공서비스중분류가 기타(텍스트입력)일 경우 
    var sEtcNm = "";
    
    if(dsSrvcResrceMlsfcSeCd.findFirstRow("CMMNS_CD_VALUE == '" + cmb2 + "'") != null) {
         var rIdx = dsSrvcResrceMlsfcSeCd.findFirstRow("CMMNS_CD_VALUE == '" + cmb2 + "'").getIndex();
         sEtcNm   = dsSrvcResrceMlsfcSeCd.getValue(rIdx, "ADDTNG_MNG_VALUE2"); //자원제공서비스중분류 - 기타추가
     }
     
    if(sEtcNm == "Y"){
        grpLot.setRowVisible(2, true);
        util.Control.setFocus(app, "ipb4");
    } else {
        grpLot.setRowVisible(2, false);
    }

    /* 2022-12-26 여가부요청 / 보건복지부 코드 셋팅*/
    for (var i = 0; i < dsSrvcResrceMlsfcSeCd.getRowCount(); i++){
        var cmmnsVal   = dsSrvcResrceMlsfcSeCd.getValue(i, "CMMNS_CD_VALUE");
        var addMngVal  = dsSrvcResrceMlsfcSeCd.getValue(i, "ADDTNG_MNG_VALUE1");
        if (vsNewVal == cmmnsVal){
//            console.log(vsNewVal);
//            console.log(cmmnsVal);
//            console.log(addMngVal);
            util.DataMap.setValue(app, "dmSelectCodes", "MOHW_SRVC_RESRCE_CL_SE_CD", addMngVal);
            break;
        }
    }    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv3SelectionChange(e){
    var cmbSvcLv3 = e.control;
    var vaNewSelt = e.newSelection;

    var dsSrvcResrceSclasSeCd = app.lookup("dsSrvcResrceSclasSeCd");
    var grpLot = app.lookup("grpResrcePvsnSrvc").getLayout();    
    var vcInput     = app.lookup("ipb4");     
    var cmb3 = app.lookup("cmbSvcLv3").value;
    
    vcInput.clear();
    grpLot.setRowVisible(2, false);     

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;

    // 2022.11.07 자원제공서비스소분류가 기타(텍스트입력)일 경우 
    var sEtcNm = "";
    
    if(dsSrvcResrceSclasSeCd.findFirstRow("CMMNS_CD_VALUE == '" + cmb3 + "'") != null) {
         var rIdx = dsSrvcResrceSclasSeCd.findFirstRow("CMMNS_CD_VALUE == '" + cmb3 + "'").getIndex();
         sEtcNm   = dsSrvcResrceSclasSeCd.getValue(rIdx, "ADDTNG_MNG_VALUE2"); //자원제공서비스중분류 - 기타추가

     }

    if(sEtcNm == "Y"){
        grpLot.setRowVisible(2, true);
        util.Control.setFocus(app, "ipb4");
    } else {
        grpLot.setRowVisible(2, false);
    }

    /* 2022-12-26 여가부요청 / 보건복지부 코드 셋팅*/
    for (var i = 0; i < dsSrvcResrceSclasSeCd.getRowCount(); i++){
        var cmmnsVal   = dsSrvcResrceSclasSeCd.getValue(i, "CMMNS_CD_VALUE");
        var addMngVal  = dsSrvcResrceSclasSeCd.getValue(i, "ADDTNG_MNG_VALUE1");
        if (vsNewVal == cmmnsVal){
//            console.log(vsNewVal);
//            console.log(cmmnsVal);
//            console.log(addMngVal);
            util.DataMap.setValue(app, "dmSelectCodes", "MOHW_SRVC_RESRCE_CL_SE_CD", addMngVal);
            break;
        }
    }    
}

/*
 * "선택" 버튼(btnSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSelectClick(e){
    var btnSelect = e.control;
    
    comboSelectCheck();    
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    app.close();
}
