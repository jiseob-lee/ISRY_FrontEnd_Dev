/************************************************
 * @파일명 : itgcm_sc_std_031.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 12:25:28
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var moPgmVisibleRowIdx = {
    "def": [5, 6, 7, 8, 9], // 기본 visible 처리 row
    "01": [5, 8, 9], // 현금
    "03": [5, 8, 9], // 바우처
    "04": [6, 8, 9], // 프로그램
    "05": [7, 8, 9], // 자원봉사
    "06": [5, 8, 9], // 시설입소
    "07": [5, 8, 9] // 대여/감면
}
var msRequestType = null;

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
            
            // 서비스 유형에 따라 화면을 구성합니다.
            var vsSrvcTypeCd = util.DataSet.getValue(app, "dsSrvcResrceMngList", 0, "SRVC_TYPE_SE_CD");                        
            selectSrvType(vsSrvcTypeCd);
                        
            util.Control.redraw(app, "grpData");
             
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
                     
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    // 하위 서브 그리드에 변경사항이 있으면 메인폼 변경사항 체크 
    var vbSubGrdMof = util.Grid.isModified(app, ["grdProgMainList", "grdProgDtlList"]);
   
    if(!vbSubGrdMof){ 
        if(!util.FreeForm.isModified(app, "grpDefForm", "MSG")) return false; 
    }
    
    // 프리폼 내 컬럼 유효성 체크
    if (!util.validate(app, "grpDefForm")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            // 저장 후 재조회를 위한 자원번호를 반환받는다.
            var vsResrceNo = app.lookup("subSave").getMetadata("RESRCE_NO");
            
            // 재조회용 dmDtlParam에 정보 저장
            util.DataMap.setValue(app, "dmDtlParam", "RESRCE_NO", vsResrceNo);
            
            doList("save");
            
            // 저장 및 재조회 완료 후 조회상태 변경
            setDtlCrud("READ");            
        }
    });
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setDtlCrud(psType) {
    
    if (psType == "READ") {
        
        util.Control.setReadOnly(app, true, "grpData");
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnUpdate", "btnDelete"]);
        
    } else {
        
        if (psType == "CREATE") {
            
        }
        
        util.Control.setReadOnly(app, false, "grpData");
        util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
        
    }
    
    util.Control.redraw(app, "grpData");
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            
            // 목록화면에서 상세에 setDtlInfo 함수실행요청시 subOnload 서브미션의
            // done 여부를 알수 없기 때문에 redraw 적용
            util.Control.redraw(app, "grpData");                        
        }
    });
}

/**
 * 상세화면의 정보를 구성한다.
 * @param {"CREATE" | "READ"} psType CRUD Type
 * @param {Object} poInitValue 조회용 initVlaue
 */
function setDtlInfo(psType, poInitValue) {
  
    // 제공서비스 정보 상세 목록 데이터 초기화
    var voDsServiceList = app.lookup("dsSrvcResrceMngList");  
    voDsServiceList.clearData();
    
    // 프로그램 목록 초기화
    var voDsProgramList = app.lookup("dsProgramList");
    voDsProgramList.clearData();
    
    if (psType == "CREATE") {            
        // 신규행 삽입
        voDsServiceList.insertRow(0);
        
        // 콤보박스 초기값 설정
        app.lookup("cmbServiceType").selectItem(0); // 서비스 유형
        
    } else if (psType == "READ") {
        if(!ValueUtil.isNull(poInitValue)){
            util.DataMap.setValue(app, "dmDtlParam", "RESRCE_NO", poInitValue["RESRCE_NO"]);
            util.DataMap.setValue(app, "dmDtlParam", "SRVC_TYPE_SE_CD", poInitValue["SRVC_TYPE_SE_CD"]);
                        
            // 자원번호 key값으로 데이터 재조회
            doList();            
        }      
    }
    
    // 취소, 저장 동작시 화면관리를 위한 요청타입 멤버변수 등록
    msRequestType = psType;
    
    setDtlCrud(psType);
}
exports.setDtlInfo = setDtlInfo;

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick( /* cpr.events.CMouseEvent */ e) {
    
    setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick( /* cpr.events.CMouseEvent */ e) {
    
    if(msRequestType == "CREATE"){
        // TODO 앱 close 적용
        alert("mdi 탭 닫기 기능 적용예정");
    } else {
         setDtlCrud("READ");
    }   
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbServiceTypeSelectionChange(e) {
    
    var cmbServiceType = e.control;
    var vsSeltVal = cmbServiceType.value;  
    
    selectSrvType(vsSeltVal);
}

/**
 * 서비스 유형 값에 따라 동적 화면 구성처리
 * @param {String} psSeltVal 서비스 유형 콤보 value 
 */
function selectSrvType(psSeltVal){
    
    if(ValueUtil.isNull(psSeltVal)) return false;
    
    var vcGrpDefFormLot = app.lookup("grpDefForm").getLayout();
    
    // Row Visible 초기화
    moPgmVisibleRowIdx.def.forEach(function(idx) {
        vcGrpDefFormLot.setRowVisible(idx, false);
    });
    
    // 서비스 유형에 따라 Row Visible 처리
    moPgmVisibleRowIdx[psSeltVal].forEach(function(idx) {
        vcGrpDefFormLot.setRowVisible(idx, true);
    });
    
    // 서비스 유형이 프로그램일 경우
    if (psSeltVal == "04") {       
        util.Control.setVisible(app, true, "tabPgm"); // 하위 프로그램 탭폴더 표시
        util.Control.setEnable(app, false, "grpServiceDiv"); // 서비스 자원분류 enabled 처리       
    } else {
        util.Control.setVisible(app, false, "tabPgm");
        util.Control.setEnable(app, true, "grpServiceDiv");
    }
}
/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv1SelectionChange(e) {
    var cmbSvcLv1 = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    
    var vcCmbSvcLv2 = app.lookup("cmbSvcLv2");
    var vcCmbSvcLv3 = app.lookup("cmbSvcLv3");
    var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");
        
    // 대분류 변경시 하위 콤보 초기화
    vcCmbSvcLv2.putValue("");
    vcCmbSvcLv3.putValue("");
    vcCmbSvcLv4.putValue("");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv2SelectionChange(e) {
    var cmbSvcLv2 = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    var vcCmbSvcLv3 = app.lookup("cmbSvcLv3");
    var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");
        
    vcCmbSvcLv3.putValue("");
    vcCmbSvcLv4.putValue("");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv3SelectionChange(e) {
    var cmbSvcLv3 = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");
    
    vcCmbSvcLv4.putValue("");
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
        
    doSave();
  
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onCsiRsfrInstNoSearch(e){
    var csiRsfrInstNo = e.control;
       
    alert("TODO 자원제공주체 검색 팝업 호출(임시 여성가족부[5])");
        
    /* 
     * 해당값이 필수값이기 때문에 임시 데이터 삽입
     */
    
    // 다이얼로그에서 returnValue가 아래와 같다고 가정
    var voReturnVal = {
        "RSFR_INST_NO" : "5",
        "RSFR_INST_NM" : "여성가족부",
    }
    
    // 실제 저장할 데이터는 dsSrvcResrceDtlMngList의 해당 컬럼에 넣고
    util.DataSet.setValue(app, "dsSrvcResrceMngList", 0, "RSFR_INST_NO", voReturnVal["RSFR_INST_NO"]);
        
    // 조회화면에 보여줄 LABEL값을 서치인풋 값에 넣는다.
    csiRsfrInstNo.value = voReturnVal["RSFR_INST_NM"];   
    
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid7Insert(e){
    var comBtnGrid7 = e.control;
    
    // 프로그램 추가시 자원번호 할당
    var vnRowIdx = util.Grid.getIndex(app, "grdProgMainList");
    var vsResrceNo = util.DataMap.getValue(app, "dmDtlParam", "RESRCE_NO");
    
    util.DataSet.setValue(app, "dsProgramList", vnRowIdx, "RESRCE_NO", vsResrceNo);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(e){
    var cmb5 = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
       
    var vcCmbSvcLv2 = app.lookup("cmbGrdSvcLv2");
    var vcCmbSvcLv3 = app.lookup("cmbGrdSvcLv3");
    var vcCmbSvcLv4 = app.lookup("cmbGrdSvcLv4");
         
    // 대분류 변경시 하위 콤보 초기화
    vcCmbSvcLv2.putValue("");
    vcCmbSvcLv3.putValue("");
    vcCmbSvcLv4.putValue("");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbGrdSvcLv2SelectionChange(e){
    var cmbGrdSvcLv2 = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
        
    var vcCmbSvcLv3 = app.lookup("cmbGrdSvcLv3");
    var vcCmbSvcLv4 = app.lookup("cmbGrdSvcLv4");
            
    vcCmbSvcLv3.putValue("");
    vcCmbSvcLv4.putValue("");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbGrdSvcLv3SelectionChange(e){
    var cmbGrdSvcLv3 = e.control;
    
     var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
           
    var vcCmbSvcLv4 = app.lookup("cmbGrdSvcLv4");
                
    vcCmbSvcLv4.putValue("");
}
