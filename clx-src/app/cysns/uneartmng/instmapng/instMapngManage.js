/************************************************
 * @파일명 : 스크롤 프레임.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 2:39:19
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
                setCrud("READ");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }                

            app.lookup("grpData").redraw();
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.FreeForm.isModified(app, "grpInstInfo", "MSG")) return false;

    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grpInstInfo")) return false;

    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

/**
 * 팝업 조건에 따라 CRUD 적용
 * @param String psType
 */
function setCrud(psType){
    
    if(psType == "CREATE"){
        app.lookup("dsList").addRowData({
                //CMIT_SE_CD : "1"
        });
        
        util.Control.setVisible(app, true,  ["btnDtlSave", "btnDtlClose"]);  //저장, 닫기
        util.Control.setVisible(app, false, ["btnDtlRevise", "btnDtlDelete", "btnDtlCancel", "btnDtlList"]); //수정, 삭제, 취소
        util.Control.setReadOnly(app, false, "grpData");
        
    } else if(psType == "READ"){
        util.Control.setVisible(app, true,  ["btnDtlRevise", "btnDtlDelete", "btnDtlClose"]);
        util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlCancel", "btnDtlList"]);
        util.Control.setReadOnly(app, true, "grpData");
    } else if(psType == "UPDATE") {
        util.Control.setVisible(app, true,  ["btnDtlSave", "btnDtlClose"]);
        util.Control.setVisible(app, false, ["btnDtlRevise", "btnDtlDelete", "btnDtlCancel", "btnDtlList"]);
        util.Control.setReadOnly(app, false, "grpData");
    
        util.Control.setEnable(app, true, ["btnFile", "btnInstSearch"]);
    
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

    var voInitValue = app.getHostProperty("initValue");
    var crudType = voInitValue["type"];
    var rowData = voInitValue["data"];
    
    app.lookup("dsList").clearData();
    
    if (voInitValue["type"]){
        setCrud(crudType);
    }

    util.Submit.send(app, 'subOnLoad', function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");

            util.DataMap.setValue(app, "dmListParam", "WLFAR_CNTER_NO", rowData["WLFAR_CNTER_NO"]);
            doList();
            
            util.Control.redraw(app, "grpData");
            
        }
    });
    
}

/*
 * "수정" 버튼(btnDtlRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlReviseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlRevise = e.control;
    
    setCrud("UPDATE");

}

/*
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlSave = e.control;

    doSave();
}

/*
 * "삭제" 버튼(btnDtlDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlDeleteClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlDelete = e.control;
    
    util.Msg.confirm(app, "삭제 하시겠습니까?", null, function() {
        util.Submit.send(app, "subDelete", function(pbSuccess) {
            if (pbSuccess) {
                //util.Control.redraw(app, "grp1");
                //util.Msg.notify(app, "INF-M005");
                 
                //util.Msg.alert(app, "삭제 되었습니다.");
                app.close();
            }
        });
    }); 
    
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlClose = e.control;
    app.close();
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    // 버튼권한 처리
    util.Auth.setBtnUseAuth(app, "btnDtlSave", "btnDtlRevise", "btnDtlDelete");
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipbInstNoSearch(e){
    var sipbInstNo = e.control;
    
    var appid       = "app/itgcms/syscmmn/popup/OrganizationView";
    var headerTitle = "기관코드 조회";
    var width       = 940;
    var height      = 760;
    var initValue = {"LINK_UNT_TASKWK_SE_CD" : "U02"}; 
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            
            var dsList = app.lookup("dsList");
            
            dsList.setValue(0, "INST_NO", voReturnVal.getValue("INST_NO"));
            dsList.setValue(0, "INST_NM", voReturnVal.getValue("INST_NM"));
            dsList.setValue(0, "SGG_CD", voReturnVal.getValue("SGG_CD"));
            //TODO 시군구코드
            dsList.setValue(0, "RPRS_TELNO", voReturnVal.getValue("RPRS_TELNO"));
            dsList.setValue(0, "RPRS_FXNO", voReturnVal.getValue("RPRS_FXNO"));
            dsList.setValue(0, "HPGE_URL_ADDR", voReturnVal.getValue("HPGE_URL_ADDR"));
            dsList.setValue(0, "INST_DADDR", voReturnVal.getValue("BPLC_PST_ADDR") + " " + voReturnVal.getValue("BPLC_DADDR"));
            
            util.Control.redraw(app, "grpInstInfo");
        }
    }, initValue);    
    
}
