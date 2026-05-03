/************************************************
 * @파일명 : 스크롤 프레임.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 2:39:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-28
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
            //첨부 파일 조회
            app.lookup("cmnsinglefileupload").getFiles();
            
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
                setCrud("READ");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }

            util.Control.redraw(app, "grpData");
         
            // 위원회구분 itemclick                     
            util.Control.dispatchEvent(app, "rdbCmitSe", "item-click");
            
        }
    });
}

/**
 * Validate check
 */
function checkValidate(){

    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    //if (!util.FreeForm.isModified(app, "grpMtgInfo", "MSG")) return false;
    
    // 프리폼 내 컬럼 유효성 체크
    if (!util.validate(app, "grpMtgInfo")) return false;

    // 안건내용
    if (app.lookup("grdItoagdList").getRowCount() <= 0) {
        util.Msg.alert(app, "안건내용을 등록 해주세요.");
        return false;
    }
    // 안건내용 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdItoagdList")) return false;

    // 참석자 목록
    if (app.lookup("grdAtndList").getRowCount() <= 0) {
        util.Msg.alert(app, "참석자를 등록해주세요.");
        return false;
    }

    // 참석자 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdAtndList")) return false;
    
    return true;
}


/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

/**
 * Primary key 값  구하기
 * @param 
 */
function doKey(){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subKey", function(pbSuccess){
        if(pbSuccess) {
            
            var mtgNo = util.DataMap.getValue(app, 'dmKey', "MTG_NO");
            
            util.DataSet.setValue(app, "dsList", 0, "MTG_NO", mtgNo);
            util.DataMap.setValue(app, "dmListParam", "MTG_NO", mtgNo);
                        
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 팝업 조건에 따라 CRUD 적용
 * @param String psType
 */
function setCrud(psType){
    
    if(psType == "CREATE"){
        app.lookup("dsList").addRowData({});
        
        util.Control.setVisible(app, true,  ["btnDtlSave", "btnDtlClose"]);  //저장, 닫기
        util.Control.setVisible(app, false, ["btnDtlRevise", "btnDtlDelete", "btnDtlCancel", "btnDtlList"]); //수정, 삭제, 취소
        util.Control.setReadOnly(app, false, "grpData");
        
        util.DataSet.setValue(app, "dsList", 0, "MTG_NO", ""); //회의번호
        util.DataSet.setValue(app, "dsList", 0, "MTG_HDMT_YMD", moment().format("YYYYMMDD"));
        util.DataSet.setValue(app, "dsList", 0, "HDMT_BGNG_HR", moment().format("HHmm"));
        
    } else if(psType == "READ"){
        util.Control.setVisible(app, true,  ["btnDtlRevise", "btnDtlDelete", "btnDtlClose"]);
        util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlCancel", "btnDtlList"]);
        util.Control.setReadOnly(app, true, "grpData");

    } else if(psType == "UPDATE") {
        util.Control.setVisible(app, true,  ["btnDtlSave", "btnDtlClose"]);
        util.Control.setVisible(app, false, ["btnDtlRevise", "btnDtlDelete", "btnDtlCancel", "btnDtlList"]);
        util.Control.setReadOnly(app, false, "grpData");
    }
    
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
    util.Auth.setBtnUseAuth(app, "btnDtlSave", "btnDtlRevise", "btnDtlDelete");
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
        
    var voInitValue = app.getHostProperty("initValue");
    var crudType = voInitValue["type"];
    var rowData = voInitValue["data"];
    
    app.lookup("dsList").clearData();
    app.lookup("dsAtndList").clearData();
    
    if (voInitValue["type"]){
        setCrud(crudType);
    }

    util.Submit.send(app, 'subOnLoad', function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");

            if (crudType == "READ") {
                util.DataMap.setValue(app, "dmListParam", "MTG_NO", rowData["MTG_NO"]);
                doList();
            } else {

                doKey();  //key값가져오기 
            }
            
            util.Control.redraw(app, "grpData");
            
            app.lookup("rdbCmitSe").focus();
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
    
    app.lookup("rdbCmitSe").focus();
    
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
    var vcFileUpload = app.lookup("cmnsinglefileupload");
    
    if (!checkValidate()) {
        return false;
    }
            
    vcFileUpload.send(doSave);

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
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComGridBtnInsert(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnGrid
     */
    var comGridBtn = e.control;

    var currentIndex = util.Grid.getIndex(app, "grdAtndList");
    
    var mtgNo = util.DataSet.getValue(app, "dsList", 0, "MTG_NO");
    
    util.DataSet.setValue(app, "dsAtndList", currentIndex, "MTG_NO", mtgNo);
    
}


/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComGridBtn2Insert(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnGrid
     */
    var comGridBtn2 = e.control;

    var currentIndex = util.Grid.getIndex(app, "grdItoagdList");
    
    var mtgNo = util.DataSet.getValue(app, "dsList", 0, "MTG_NO");
    
    util.DataSet.setValue(app, "dsItoagdList", currentIndex, "MTG_NO", mtgNo);
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInputEntrstPicNoSearch(e){
    var comSearchInputEntrstPicNo = e.control;
    
    if (ValueUtil.isNull(app.lookup("rdbCmitSe").value)){
        util.Msg.alert(app, "지원단구분을 선택해주세요.");
        return false;
    }

    var appid = "app/regns/common/popup/sugrMtgPopup";
    var headerTitle = "참석대상자 검색";
    var rowIndex = app.lookup("grdAtndList").getSelectedRowIndex();
    var instSe = app.lookup("rdbCmitSe").value;
    
    var initValue = {
        instSe : instSe,
        cmitSe : "",
    };
    
    util.Dialog.open(app, appid, headerTitle, 940, 760, function(e) {
    
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            var dsAtndList = app.lookup("dsAtndList");
            dsAtndList.setValue(rowIndex, "INST_NM", voReturnVal["INST_NM"]); //기관명
            dsAtndList.setValue(rowIndex, "ENTRST_PIC_NM", voReturnVal["ENTRST_PIC_NM"]); //위원성명
            dsAtndList.setValue(rowIndex, "CMIT_JBTTL_SE_CD", voReturnVal["CMIT_JBTTL_SE_CD"]); //직책
            
            dsAtndList.setValue(rowIndex, "CMIT_CNSTTN_MNG_NO", voReturnVal["CMIT_CNSTTN_MNG_NO"]); //위원회구성관리번호
            
            util.Control.redraw(app, "grpData");
        }
    
    }, initValue);
    
}

