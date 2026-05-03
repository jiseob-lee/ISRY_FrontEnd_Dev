/************************************************
 * @파일명 : pensnGiveDcsnReg.js
 * @프로그램명 :  
 * @작성자 : Gyu.Ha.Baek
 * @작성일자: 2023. 07. 13. 오후 5:30:49
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * 2023-07-27 Paging 처리 방식 변경 (강화영 수석 :기존 페이징 방식에 문제 있어서 사용 권유하지않는다고 함, 후속 작업자 참고 바람)
 * [2023-08-30, Gyu.Ha.Baek] PRE 반영
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var voInitValue = {};
var newYn = 'N';
//=================================================================================
// [Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    // 조회조건에 EnterKey 활성화
    util.Group.initSearchBox(app, "grpSearch");
    
    // 기존 화면에서 전달받은 Grid의 선택된 rowData를 그대로 저장 후 조회에 사용
    voInitValue = app.getHostProperty("initValue");
    
    if(!ValueUtil.isNull(voInitValue)){
        var gridRowData = voInitValue.gridRowData;
        if(!ValueUtil.isNull(gridRowData)){
            var TRPR_INFO_NO = gridRowData.TRPR_INFO_NO;
            var RECIPI_MNG_NO = gridRowData.RECIPI_MNG_NO;
            if(!ValueUtil.isNull(TRPR_INFO_NO)){
                app.lookup("dmSearch2").setValue("TRPR_INFO_NO", TRPR_INFO_NO);
                app.lookup("dmSearch2").setValue("RECIPI_MNG_NO", RECIPI_MNG_NO);
            }            
        }
    }
    
    // 목록 조회    
    util.Submit.send(app, "subOnload", function(pbSuccess) {

        if (pbSuccess) {

            doList();
            
        }
        
        
    });
    
    /*
     * 지자체 사용자가 아닌 경우 정렬 및 신규 버튼 숨김처리
     * 공통코드의 AUTHRT_SE_CD의 ADDTNG_MNG_VALUE1 값을 보면 지자체 관련 담당자는 모두 U01이므로 해당 값으로 설정
     */
    if(util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD") == "U01"){
        app.lookup("comBtnGrid1").visible = true;
        app.lookup("btnNew").visible = true;
        app.lookup("cominfomsg4").visible = true;
        // 하단부 메세지 노출 및 크기 원상복구
        app.lookup("grp3").getLayout().setRowVisible(0, true);
        app.lookup("grp3").getLayout().setRowVisible(1, true);
        app.lookup("grp3").getLayout().setRowVisible(2, true);
        app.lookup("grpList").getLayout().setRows(["25px", "1fr","25px", "1fr","25px", "25px", "25px"]);
    }else{
        app.lookup("comBtnGrid1").visible = false;
        app.lookup("btnNew").visible = false;
        app.lookup("cominfomsg4").visible = false;
        // 하단부 메세지 숨김 및 크기 조절
        app.lookup("grp3").getLayout().setRowVisible(0, false);
        app.lookup("grp3").getLayout().setRowVisible(1, false);
        app.lookup("grp3").getLayout().setRowVisible(2, false);
        app.lookup("grpList").getLayout().setRows(["25px", "1fr","25px", "1fr","0px", "0px", "0px"]);        
        
    }
    
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    // 버튼권한 처리
    util.Auth.setBtnUseAuth(app, ["btnSave"], [], ["btnDelete"], []);    
}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

    //조회 서브미션 호출
    util.Submit.send(app, "subSelectPensnGiveDcsnList", function(pbSuccess){
        if(pbSuccess) {
            
            // 그리드 내용이 존재할 경우 첫번째 로우 기본 선택
            if(app.lookup("dsPensnGiveDcsnList").getRowCount() > 0){
                util.Grid.selectRow(app, "grdList", 0);
                
            }
                        
            // 상세 데이터 재처리    
            app.lookup("grp60").redraw();
            
            // 등록 버튼을 눌러서 온 경우 신규 버튼을 누른 것과 같이 처리한다. 
            if(voInitValue.clickType == "NEW"){
                util.Control.dispatchEvent(app, "btnNew", "click");
            }
            
        }
        
    });
    
}

/**
 * 버튼 숨김처리 활성화
 * @param btnId - 버튼ID
 * @param visibleBoolean - 활성화여부
 */
function btnStatus(btnId, visibleBoolean){    
    /** @type cpr.controls.UIControl */
    var btnObj = app.lookup(btnId);
    btnObj.visible = visibleBoolean;
    
}

/**
 * 상세입력정보 활성화 처리 활성화
 * @param formBoolean - enabled활성화여부
 * @param paramGrpObj - enabled를 처리할 그룹명
 */
function grpFormStatus(formBoolean, paramGrpObj){
        
    // 기본 form 그룹 값
    var grpObj;
    if(paramGrpObj == null || paramGrpObj == undefined){        
        /** @type cpr.controls.Container */
        grpObj = app.lookup("grp60");
    }else{
        // 하위 그룹이 있거나 생길 경우의 type 조회
        /** @type cpr.controls.Container */
        grpObj = app.lookup(paramGrpObj);
    }
    
    var children = grpObj.getChildren();
    children.forEach(function(obj, idx){
        
        // 각 컨트롤들의 ID (output, inputBox....등)
        var id = obj.id
        /** @type cpr.controls.Container */
        var childrenObj = app.lookup(id);
        var childrenObjId = childrenObj.id
        // output의 경우 단순 텍스트이므로 처리하지않고, 그 외의 입력종류의 경우 제어
        if(childrenObj.type != "output"){
            
            // 하위 자식 명이 그룹(타입명 container)인 경우, 다시 함수를 호출해서 처리한다
            if(childrenObj.type ==  "container"){
                
                grpFormStatus("Y", childrenObjId);
                
            }else{
                
                // 일반 컨트롤인 경우 (cmb4의 경우는 활성화에서 제외한다)
                switch(childrenObj.type){
                               
                    case "combobox" :
                        /** @type cpr.controls.ComboBox */
                        var cmbObj = app.lookup(childrenObjId);
                        if(formBoolean == "Y" && childrenObjId != "cmb4"){
                            cmbObj.enabled = true;
                        }else{
                            cmbObj.enabled = false;
                        }
                        // 기본 값 초기화 및 새로고침
                        cmbObj.value = "";
                        cmbObj.redraw();
                        break;
                        
                    case "dateinput" :     
                        /** @type cpr.controls.DateInput */
                        var dateObj = app.lookup(childrenObjId);
                        if(formBoolean == "Y"){
                            dateObj.enabled = true;
                        }else{
                            dateObj.enabled = false;
                        }
                        
                        // 기본 값 초기화 및 새로고침
                        dateObj.value = "";
                        dateObj.redraw();
                        break;
                        
                    case "inputbox" :
                        /** @type cpr.controls.InputBox */
                        var ipbObj = app.lookup(childrenObjId);
                        if(formBoolean == "Y" && childrenObjId != "ipb29"){
                            ipbObj.enabled = true;
                        }else{
                            ipbObj.enabled = false;
                        }
                        
                        // 기본 값 초기화 및 새로고침
                        ipbObj.value = "";
                        ipbObj.redraw();
                        break;
                        
                    case "searchinput" :
                        /** @type cpr.controls.SearchInput */
                        var searchInputObj = app.lookup(childrenObjId);
                        if(formBoolean == "Y" && childrenObjId != "searchinputAddr5"){
                            searchInputObj.enabled = true;
                        }else{
                            searchInputObj.enabled = false;
                        }
                        
                        // 기본 값 초기화 및 새로고침
                        searchInputObj.value = "";
                        searchInputObj.redraw();
                        break;
                        
                }
                
            }
            
            // 전화번호 별도 초기화
            app.lookup("ipb11").value = "";
            
        }
        
    });
    
}

/**
 * 하위 콤보박스 값 제어
 * @param cmbData - cmb03에서 전달하는 value
 */
function cmbStatus(cmbData){
    
    // 변경, 정지, 상실인 경우 하위 코드를 가져오고, 아닐 경우 기존의 전체 코드를 다시 세팅한다.
    if(cmbData == "02" || cmbData == "03" || cmbData == "05" ){
        var condition = "";
        condition = "UP_CMMNS_CD_VALUE == " + "'" + cmbData + "'";
        app.lookup("dsSttsOcrnCsSeCd").setFilter(condition);
        app.lookup("opt120").style.addClass("require");
        
        // 상태 값에서 변경, 정지, 상실을 선택한 경우 변경/정지/상실 사유 활성화
        app.lookup("cmb4").enabled = true;
        
        // 담당자와 현재 지자체를 변경시킬 것이므로 선택 할 수 있게 전부 초기화 처리
        if(cmbData == "02"){
            
            app.lookup("dmSave").setValue("PIC_ENFSN_NO", "");
            app.lookup("dmSave").setValue("PIC_ENFSN_NM", "");
            app.lookup("dmSave").setValue("PIC_INST_NO", "");
            app.lookup("dmSave").setValue("PIC_INST_NM", "");
            app.lookup("dmSave").setValue("PIC_TELNO", "");
            app.lookup("dmSave").setValue("PENSN_GIVE_CHG_LCGOV_NO", "");
            app.lookup("dmSave").setValue("PENSN_GIVE_CHG_LCGOV_NM", "");
            app.lookup("dmSave").setValue("PENSN_GIVE_STTS_BGNG_YM", "");
            app.lookup("opt7").style.removeClass("require");
            app.lookup("dti2").userAttr("required", "");
            app.lookup("searchinputAddr3").redraw();
            app.lookup("searchinputAddr4").redraw();
            app.lookup("searchinputAddr5").redraw();

        }
        
    }else{
        app.lookup("dsSttsOcrnCsSeCd").clearFilter();
        app.lookup("opt120").style.removeClass("require");
    }
    
    // 상태 값이 변경이 아닌 경우 수당지급상태시작월에 필수 체크 표시 추가
    if(cmbData != "02" && app.lookup("opt7").style.hasClass("require") == false){
//        console.log("hasClass ::: ", app.lookup("opt7").style.hasClass("require"));
        app.lookup("opt7").style.addClass("require");
        app.lookup("dti2").userAttr("required", "Y");        
    }
    
//    console.log("userAttr ::: ", app.lookup("dti2").userAttr());
    
    // 새로고침
    app.lookup("ipb2").redraw();
    app.lookup("cmb4").redraw();
    app.lookup("dti2").redraw();
    
}

/**
 * 하위 입력창 값 제어
 * @param param - 변경, 상실, 정지 사유 코드 4자리
 */
function sttsOcrnCsCnStatus(param){
    
    // 4자리중 이벤트 처리를 위해 뒷자리 2자리를 저장
    var parseVal = param.slice(-2);
    // 뒷자리가 99인 경우 텍스트 활성화
    if(parseVal == "99"){
        app.lookup("ipb29").enabled = true;
    }else{
        // 아닐 경우 비활성화 및 입력 값 초기화
        app.lookup("ipb29").enabled = false;
        app.lookup("ipb29").value = "";
    }
    
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    app.lookup("dmSearch2").reset();
    util.Control.redraw(app, ["grpSearch"]);
}


/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(e){
    var grdList = e.control;
    // 신규 버튼을 누른 후, 다시 그리드를 클릭해서 상세 값을 변경하게 하기위해 추가
    onGrdListSelectionChange(e);
    
    // 상태 발생 순서를 클릭 했을 때만 그리드를 활성화 시킨다
    var cellIndex = grdList.getCellIndex("TASKWK_OCRN_SQNCE");
    if(e.cellIndex == cellIndex){
        grdList.readOnly = false;
    }else{
        grdList.readOnly = true;
    }
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrdListSelectionChange(e){
    var grdList = e.control;
    
    // 선택한 그리드 로우 데이터
    var grdRowData = app.lookup("grdList").getSelectedRow();
    
    // 로우 선택 마다 dsList 초기화
//    app.lookup("grdList").revertData();
    app.lookup("btnSave").value = "수정";
    
    /*
     * 상태 값이 없는 경우는 신규등록이므로 저장버튼 노출, 삭제 버튼 비활성화
     */
    var pensnGiveSttsSeCd = grdRowData.getValue("PENSN_GIVE_STTS_SE_CD");    
    
    // 기존 데이터가 있는 경우
    if(!ValueUtil.isNull(pensnGiveSttsSeCd)){
        
        // 선택된 데이터가 있는지 확인
        var selectRowIdx = grdList.getSelectedRowIndex();
        if(!ValueUtil.isNull(selectRowIdx)){
            
            // 현재 담당자
            var picEnfsnNo = grdRowData.getValue("PIC_ENFSN_NO");
            // 수당지급변경이전지자체번호
            var pensnGiveChgBfeLcgovNo = grdRowData.getValue("PENSN_GIVE_CHG_BFE_LCGOV_NO");
            // 수당지급변경현재지자체번호
            var pensnGiveChgLcgovNo = grdRowData.getValue("PENSN_GIVE_CHG_LCGOV_NO");
            // 수당지급시작월
            var pensnGiveSttsBgngYm = grdRowData.getValue("PENSN_GIVE_STTS_BGNG_YM");
            
            // 활성화 가능여부 확인
            var editYn = false;
            
            // 담당자가 현재까지 등록되지않은 경우, 업무가 이전되지않았으므로 상황에 따라 분기
            if(ValueUtil.isNull(picEnfsnNo)){
                
                /*
                 * 1. 로그인 사용자의 기관번호와 수당지급변경이전지자체번호가 같은 경우, 넘겨주는 쪽이므로 활성화
                 * 2. 로그인 사용자의 기관번호와 수당지급변경현재지자체번호가 같은 경우, 담당자를 저장해야하므로 활성화
                 * 3. 그 외 케이스는 전부 비활성화
                 */                 
                if((util.Auth.getUserInfo(app, "INST_NO") == pensnGiveChgBfeLcgovNo) || (util.Auth.getUserInfo(app, "INST_NO") == pensnGiveChgLcgovNo)){
                    // FRST 등록한 유저ID가 로그인한 사용자인 경우 + 관리자인 경우 활성화 분기 처리 필요? 일단 그냥 활성화
                    editYn = true;
                }else{
                    editYn = false;
                }
                
            }else{
                
                // 로그인 사용자의 기관번호와 수당지급변경현재지자체번호가 같은 경우
                if(util.Auth.getUserInfo(app, "INST_NO") == pensnGiveChgLcgovNo){
                                        
                    editYn = true;                    
                    // 담당자가 로그인한 사용자인 경우
//                    if(picEnfsnNo == util.Auth.getUserInfo(app, "ENFSN_NO")){
//                        // 수급시작월이 등록되지않은 경우만 수정 가능
//                    }else{                        
//                        // 관리자인 경우만 활성화 추가 (?)
//                        
//                    }
                    
                }else{
                    
                    // 로그인 사용자의 기관번호와 수당지급변경현재지자체번호가 다른 경우 비활성화 
                    editYn = false;
                    
                }
                
            }
            
            // 수정여부 활성화 일 때 노출
            if(editYn){
         
                // 입력 활성화
                grpFormStatus("Y");
                
                // 저장 버튼 노출
                btnStatus("btnSave", true);
                
                // 삭제 버튼 노출
                btnStatus("btnDelete", true);
                
                // 이미 등록된 내용들은 PK 값의 수정이 불가능해야하므로 비활성화 추가 진행
                app.lookup("cmb3").enabled = false;
                app.lookup("dti1").enabled = false;
                
                // 입력사유 활성화여부 확인
                var STTS_OCRN_CS_SE_CD_VAL = grdRowData.getValue("STTS_OCRN_CS_SE_CD")
                if(!ValueUtil.isNull(STTS_OCRN_CS_SE_CD_VAL)){
                    sttsOcrnCsCnStatus(STTS_OCRN_CS_SE_CD_VAL);    
                }
                
                // 상태 값에서 변경, 정지, 상실을 선택한 경우는 변경/정지/상실 사유를 수정해야할 수 있으므로 해당 기능 활성화
                if(pensnGiveSttsSeCd == "02" || pensnGiveSttsSeCd == "03" || pensnGiveSttsSeCd == "05"){  
                    app.lookup("cmb4").enabled = true;
                }else{
                    app.lookup("cmb4").enabled = false;
                }
                
            }else{
                
                // 저장 버튼 숨김
                btnStatus("btnSave", false);
                
                // 삭제 버튼 노출
                btnStatus("btnDelete", false);
                
                // 입력 비활성화
                grpFormStatus("N");
                
            }
            
        }
        
        
    }else{  // 데이터가 없는 최초 등록 화면인 경우
        
        // 초기화
        app.lookup("dmSave").clear();
        // 저장 버튼 숨김
        btnStatus("btnSave", false);
        // 삭제 버튼 숨김
        btnStatus("btnDelete", false);
        
    }
    
    /*
     * 기존 값이 존재하는 경우, 값을 설정한다.
     * 데이터 저장 및 수정을 그리드로 노출 및 처리하지않게 요청받아, 그리드가 아닌 데이터맵으로 데이터 매핑 처리 (상대컬럼 바인딩 사용불가)
     * dmSave.build(grdRowData); 공통 기능이 사용되지않아 개별 바인딩 
     */
    /** @type cpr.data.DataMap */
    var dmSave = app.lookup("dmSave");
    app.lookup("dmSave").setValue("RECIPI_MNG_NO", grdRowData.getValue("RECIPI_MNG_NO"));
    app.lookup("dmSave").setValue("INDV_IDNTFC_NO", grdRowData.getValue("INDV_IDNTFC_NO"));    
    app.lookup("dmSave").setValue("PENSN_GIVE_STTS_SE_CD", grdRowData.getValue("PENSN_GIVE_STTS_SE_CD"));
    app.lookup("dmSave").setValue("PENSN_GIVE_STTS_OCRN_YMD", grdRowData.getValue("PENSN_GIVE_STTS_OCRN_YMD"));
    app.lookup("dmSave").setValue("RCMDTN_SHELTR_NO", grdRowData.getValue("RCMDTN_SHELTR_NO"));
    app.lookup("dmSave").setValue("RCMDTN_SHELTR_NM", grdRowData.getValue("RCMDTN_SHELTR_NM"));
    app.lookup("dmSave").setValue("RCMDTN_YMD", grdRowData.getValue("RCMDTN_YMD"));
    app.lookup("dmSave").setValue("PENSN_GIVE_STTS_BGNG_YM", grdRowData.getValue("PENSN_GIVE_STTS_BGNG_YM"));
    app.lookup("dmSave").setValue("MM_PENSN_GIVE_AMT", grdRowData.getValue("MM_PENSN_GIVE_AMT"));
    app.lookup("dmSave").setValue("PENSN_GIVE_CHG_LCGOV_NO", grdRowData.getValue("PENSN_GIVE_CHG_LCGOV_NO"));
    app.lookup("dmSave").setValue("PENSN_GIVE_CHG_LCGOV_NM", grdRowData.getValue("PENSN_GIVE_CHG_LCGOV_NM"));
    app.lookup("dmSave").setValue("PENSN_GIVE_CHG_BFE_LCGOV_NO", grdRowData.getValue("PENSN_GIVE_CHG_BFE_LCGOV_NO"));
    app.lookup("dmSave").setValue("PENSN_GIVE_CHG_BFE_LCGOV_NM", grdRowData.getValue("PENSN_GIVE_CHG_BFE_LCGOV_NM"));
    app.lookup("dmSave").setValue("STTS_OCRN_CS_SE_CD", grdRowData.getValue("STTS_OCRN_CS_SE_CD"));
    app.lookup("dmSave").setValue("STTS_OCRN_CS_CN", grdRowData.getValue("STTS_OCRN_CS_CN"));
    app.lookup("dmSave").setValue("PIC_ENFSN_NO", grdRowData.getValue("PIC_ENFSN_NO"));
    app.lookup("dmSave").setValue("PIC_ENFSN_NM", grdRowData.getValue("PIC_ENFSN_NM"));
    app.lookup("dmSave").setValue("PIC_INST_NO", grdRowData.getValue("PIC_INST_NO"));
    app.lookup("dmSave").setValue("PIC_INST_NM", grdRowData.getValue("PIC_INST_NM"));
    app.lookup("dmSave").setValue("PIC_TELNO", grdRowData.getValue("PIC_TELNO"));
    newYn = 'N'
    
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
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    //if (!util.validate(app, "grp60")) return false; -> 해당 공통 기능이 정상 동작하지않아 직접 값 확인으로 변경
    
    // 필수 값 체크
    var PENSN_GIVE_STTS_SE_CD_CHK = ValueUtil.isNull(app.lookup("dmSave").getValue("PENSN_GIVE_STTS_SE_CD"));
    var PENSN_GIVE_STTS_OCRN_YMD_CHK = ValueUtil.isNull(app.lookup("dmSave").getValue("PENSN_GIVE_STTS_OCRN_YMD"));
    var MM_PENSN_GIVE_AMT_CHK = ValueUtil.isNull(app.lookup("dmSave").getValue("MM_PENSN_GIVE_AMT"));
    var PENSN_GIVE_STTS_BGNG_YM_CHK = ValueUtil.isNull(app.lookup("dmSave").getValue("PENSN_GIVE_STTS_BGNG_YM"));
    var RCMDTN_SHELTR_NO_CHK = ValueUtil.isNull(app.lookup("dmSave").getValue("RCMDTN_SHELTR_NO"));
    var RCMDTN_YMD_CHK = ValueUtil.isNull(app.lookup("dmSave").getValue("RCMDTN_YMD"));
    
    var STTS_OCRN_CS_SE_CD_CHK = false;
    var STTS_OCRN_CS_CN_CHK = false;
    
    //수당지급변경지자체번호가 변경 된 경우 기존의 값을 이전 지차체 코드 값으로 변경
    var grdRowData = app.lookup("grdList").getSelectedRow();
    
    // 필수 값 확인을 위한 현재 값 변수 저장
    var cmb3Val = app.lookup("cmb3").value;
    var cmb4Val = app.lookup("cmb4").value;
    
    // 상태 값이 존재하는 경우
    if(!ValueUtil.isNull(cmb3Val)){
                
        // 변경/정지/상실 사유인 경우 필수 선택 확인        
        if(cmb3Val == "02" || cmb3Val == "03" || cmb3Val == "05" ){
            
            // 변경/정지/상실 사유인 경우의 하위코드 필수 입력 여부 확인
            STTS_OCRN_CS_SE_CD_CHK = ValueUtil.isNull(cmb4Val);
            
            // 변경/정지/상실 사유의 하위 코드 선택이 텍스트 입력인 경우 추가 확인
            if(!ValueUtil.isNull(cmb4Val)){
                
                if(cmb4Val.indexOf("99") > -1){
                    
                    // 상태 사유 입력 여부 체크
                    STTS_OCRN_CS_CN_CHK = ValueUtil.isNull(app.lookup("dmSave").getValue("STTS_OCRN_CS_CN"));

                }

            }
            
            // 상태 값이 변경인 경우는 수당지급상태시작월의 필수 값을 체크하지않도록 강제로 false 처리
            if(cmb3Val == "02"){
                PENSN_GIVE_STTS_BGNG_YM_CHK = false;
            }
            
        }

    }
    
    
    // 변경인 경우를 제외하고는 현재 로그인한 사용자의 소속 기관코드를 수당지급변경이전지자체번호로 설정한다.
    if(cmb3Val != "02"){
        app.lookup("dmSave").setValue("PENSN_GIVE_CHG_BFE_LCGOV_NO", util.Auth.getUserInfo(app, "INST_NO"));
        app.lookup("dmSave").setValue("PENSN_GIVE_CHG_BFE_LCGOV_NM", util.Auth.getUserInfo(app, "INST_NM"));        
    }
    
    app.lookup("dmSave").setValue("DEL_YN", 'N');
    app.lookup("dmSave").setValue("NEW_YN", newYn);    
//    console.log("dmSave ::: ", app.lookup("dmSave").getDatas());
    
    // 필수 값이 빈 값이 존재하면 반환
    if(
        PENSN_GIVE_STTS_SE_CD_CHK == true || PENSN_GIVE_STTS_OCRN_YMD_CHK == true || MM_PENSN_GIVE_AMT_CHK == true || STTS_OCRN_CS_SE_CD_CHK == true  ||  
        STTS_OCRN_CS_CN_CHK == true || PENSN_GIVE_STTS_BGNG_YM_CHK || RCMDTN_SHELTR_NO_CHK == true || RCMDTN_YMD_CHK == true
    ){
        util.Msg.alert(app, "필수 값을 확인해주세요.");
        return false;
    }else{
                
        util.Msg.confirm(app, "수당지급결정을 저장하시겠습니까?", null, function(){
            
            // 저장 서브미션 호출
            util.Submit.send(app, "subSavePensnGiveDcsnReg", function(pbSuccess){
                if(pbSuccess) {
        
                    // 화면 재처리
                    doList();
    
                }
                
            });
            
        }, function(){
             /*취소버튼 콜백*/            
        }, "알림", null, true);
        
    }
    
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    util.Msg.confirm(app, "선택된 자료를 삭제하시겠습니까?", null, function(){
        /*확인버튼 콜백*/
        util.Submit.send(app, "subDeletePensnGiveDcsn", function(pbSuccess){
            if(pbSuccess) {
                // 조회 목록 재처리
                doList();
            }
        });
    }, function(){
         /*취소버튼 콜백*/            
    }, "알림", null, true);
        
}

/*
 * "신규" 버튼(btnNew)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnNewClick(e){
    var btnNew = e.control;
    
    // 버튼 노출
    btnStatus("btnSave", true);
    btnStatus("btnDelete", false);
    app.lookup("btnSave").value = "등록";
    // 상세 그룹 초기화
    app.lookup("grdList").revertData();
    grpFormStatus("Y");
    
    // 상태는 선택하게끔 초기화 처리
    app.lookup("dmSave").setValue("PENSN_GIVE_STTS_SE_CD", "");
    newYn = 'Y';
    
    // 데이터 세팅 호출
    gridDataSetting();

}

/*
 * 기존 값을 세팅
 */
function gridDataSetting(cmbValue){
    
    // 그리드 데이터 저장
    var gridRowData;
    
    // 신규 등록
    if(app.lookup("grdList").getRowCount() == 0){
        
        // 화면에서 받은 데이터 목록
        var voGridRowData = voInitValue.gridRowData;
        
        if(!ValueUtil.isNull(voGridRowData)){
            
            // 화면에서 받은 수급자관리번호, 개인식별번호 값 설정
            app.lookup("dmSave").setValue("RECIPI_MNG_NO", voGridRowData.RECIPI_MNG_NO);
            app.lookup("dmSave").setValue("INDV_IDNTFC_NO", voGridRowData.INDV_IDNTFC_NO);
            
            // 기존에 등록된 값이 없는 경우에만 현재 로그인된 사용자 정보를 설정한다.
            app.lookup("dmSave").setValue("PIC_ENFSN_NO", util.Auth.getUserInfo(app, "ENFSN_NO")); // 로그인 사용자번호
            app.lookup("dmSave").setValue("PIC_ENFSN_NM", util.Auth.getUserInfo(app, "USER_NM")); // 로그인 사용자번호
            app.lookup("dmSave").setValue("PIC_INST_NO", util.Auth.getUserInfo(app, "INST_NO")); // 로그인 사용자 소속 기관번호
            app.lookup("dmSave").setValue("PIC_INST_NM", util.Auth.getUserInfo(app, "INST_NM")); // 로그인 사용자 소속 기관명
            app.lookup("dmSave").setValue("PENSN_GIVE_CHG_LCGOV_NO", util.Auth.getUserInfo(app, "INST_NO")); // 로그인 사용자 소속 기관번호
            app.lookup("dmSave").setValue("PENSN_GIVE_CHG_LCGOV_NM", util.Auth.getUserInfo(app, "INST_NM")); // 로그인 사용자 소속 기관명            
            app.lookup("dmSave").setValue("PIC_TELNO", util.Auth.getUserInfo(app, "WRD_TELNO")); // 로그인 사용자 유선전화번호
            app.lookup("dmSave").setValue("PIC_TELNO", util.Auth.getUserInfo(app, "WRD_TELNO")); // 로그인 사용자 유선전화번호    
            app.lookup("dmSave").setValue("MM_PENSN_GIVE_AMT", 0);
            
        }
        

    }else{  // 기존 데이터가 있는 경우
        
        // 마지막 행의 값을 가져온다
        gridRowData = app.lookup("dsPensnGiveDcsnList").getRowData(app.lookup("grdList").getRowCount()-1);
        
        // 마지막 행의 값 저장
        app.lookup("dmSave").build(gridRowData);
        
        // 상태는 선택하게끔 초기화 처리
        app.lookup("dmSave").setValue("PENSN_GIVE_STTS_SE_CD", "");
        
        // 변경된 상태 값을 다시 설정한다.
        if(!ValueUtil.isNull(cmbValue)){
            app.lookup("dmSave").setValue("PENSN_GIVE_STTS_SE_CD", cmbValue);    
        }
        
        // 변경,정지,상실 사유 하위 콤보박스, 사유 입력창 초기화
        app.lookup("cmb4").value = "";
        app.lookup("cmb4").enabled = false;
        app.lookup("ipb29").enabled = false;
        app.lookup("ipb29").value = "";
        
   
    }
    
    // 날짜는 오늘 및 이번 달로 설정
    app.lookup("dti1").value = moment().subtract(0, "months").format("YYYYMMDD");
    app.lookup("dti2").value = moment().subtract(0, "months").format("YYYYMM");
    
    // 화면 재처리
    app.lookup("grdList").redraw();
    
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){
    var cmb3 = e.control;
          
    // 변경,정지,상실 사유 하위 콤보박스 초기화
    app.lookup("cmb4").clearSelection();
    app.lookup("cmb4").enabled = false;
    // 변경,정지,상실 사유 입력창 초기화
    app.lookup("ipb29").enabled = false;
    app.lookup("ipb29").value = "";
    
    // 하위 콤보박스의 값 호출
    if(!ValueUtil.isNull(cmb3.value)){
        
        // 기존 데이터 세팅
        gridDataSetting(cmb3.value);
        
        // 하위 콤보 변경/정지/상실 사유 값 필터링
        cmbStatus(cmb3.value);
        
    }
    
    // 새로고침
    app.lookup("searchinputAddr4").redraw();
    app.lookup("searchinputAddr5").redraw();
    app.lookup("ipb11").redraw();    
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e){
    var cmb4 = e.control;
    if(!ValueUtil.isNull(cmb4.value)){        
        sttsOcrnCsCnStatus(cmb4.value);        
    }    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddr2Click(e){
    var searchinputAddr2 = e.control;
    util.Dialog.open(app, "app/pubms/slfrlsprtpensn/popup/OrganizationView", "기관검색", 1200, 600, function(e) {
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        if(!ValueUtil.isNull(voReturnVal)){
            app.lookup("dmSave").setValue("RCMDTN_SHELTR_NM", voReturnVal.getValue("INST_NM")); // 추천쉼터명
            app.lookup("dmSave").setValue("RCMDTN_SHELTR_NO", voReturnVal.getValue("INST_NO")); // 추천기관번호
            // 새로고침
            app.lookup("searchinputAddr2").redraw();
        }
    });
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSearchinputAddr2Clear(e){
    var searchinputAddr2 = e.control;
    app.lookup("dmSave").setValue("RCMDTN_SHELTR_NM", "");
    app.lookup("dmSave").setValue("RCMDTN_SHELTR_NO", "");
    // 새로고침
    app.lookup("searchinputAddr2").redraw();
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddr3Click(e){
    var searchinputAddr3 = e.control;
        
    util.Dialog.open(app, "app/pubms/slfrlsprtpensn/popup/ResrceOrganizationView", "수당지급지자체 조회", 1200, 600, function(e) {
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        if(!ValueUtil.isNull(voReturnVal)){
            app.lookup("dmSave").setValue("PENSN_GIVE_CHG_LCGOV_NM", voReturnVal.getValue("INST_NM")); //담당기관명
            app.lookup("dmSave").setValue("PENSN_GIVE_CHG_LCGOV_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
            // 새로고침
            app.lookup("searchinputAddr3").redraw();
        }
    });
    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSearchinputAddr3Clear(e){
    var searchinputAddr3 = e.control;
    app.lookup("dmSave").setValue("PENSN_GIVE_CHG_LCGOV_NM", "");
    app.lookup("dmSave").setValue("PENSN_GIVE_CHG_LCGOV_NO", "");
    // 새로고침
    app.lookup("searchinputAddr3").redraw();
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddr4Click(e){
    var searchinputAddr4 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "담당자 조회", 940, 760, function(e) {
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;            
//            console.log("returnValue : ", returnValue.getDatas());
            app.lookup("dmSave").setValue("PIC_ENFSN_NM", returnValue.getValue("FLNM"));        //담당자명
            app.lookup("dmSave").setValue("PIC_ENFSN_NO", returnValue.getValue("MEMBER_NO"));   //담당자번호
            app.lookup("dmSave").setValue("PIC_INST_NM", returnValue.getValue("INST_NM"));      //담당기관명
            app.lookup("dmSave").setValue("PIC_INST_NO", returnValue.getValue("INST_NO"));      //담당기관번호            
            app.lookup("dmSave").setValue("PIC_TELNO", returnValue.getValue("WRD_TELNO"));      //담당자전화번호
            // 새로고침
            app.lookup("searchinputAddr4").redraw();
            app.lookup("searchinputAddr5").redraw();
            app.lookup("ipb11").redraw();
            
        }
        
    });
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSearchinputAddr4Clear(e){
    var searchinputAddr4 = e.control;
    app.lookup("dmSave").setValue("PIC_ENFSN_NM", "");
    app.lookup("dmSave").setValue("PIC_ENFSN_NO", "");
    app.lookup("dmSave").setValue("PIC_INST_NM", "");
    app.lookup("dmSave").setValue("PIC_INST_NO", "");
    app.lookup("dmSave").setValue("PIC_TELNO", "");
    // 새로고침
    app.lookup("searchinputAddr4").redraw();
    app.lookup("searchinputAddr5").redraw();
    app.lookup("ipb11").redraw();
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddr5Click(e){
    var searchinputAddr5 = e.control;
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationAuthryView", "권한별기관검색", 1200, 600, function(e) {
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        if(!ValueUtil.isNull(voReturnVal)){
            app.lookup("dmSave").setValue("PIC_INST_NM", voReturnVal.getValue("INST_NM")); //담당기관명
            app.lookup("dmSave").setValue("PIC_INST_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
            // 새로고침
            app.lookup("searchinputAddr5").redraw();
        }
    });
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSearchinputAddr5Clear(e){
    var searchinputAddr5 = e.control;
    app.lookup("dmSave").setValue("PIC_INST_NM", "");
    app.lookup("dmSave").setValue("PIC_INST_NO", "");
    // 새로고침
    app.lookup("searchinputAddr5").redraw();
}

/*
 * 사용자 정의 컨트롤에서 save 이벤트 발생 시 호출.
 * 저장 클릭 이벤트
 */
function onComBtnGrid1Save(e){
    var comBtnGrid1 = e.control;
    
    if(app.lookup("dsPensnGiveDcsnList").isModified()){
        
        var editStatus = false;
        
        // 수정된 DataSet의 Row index
        var modifiedKeyIndex = app.lookup("dsPensnGiveDcsnList").getRowStatedIndices(cpr.data.tabledata.RowState.UPDATED);        
        if(!ValueUtil.isNull(modifiedKeyIndex)){
            
            // 현재 수정된 내용에서 날짜, 상태코드, 순번을 가져와서 필터 값으로 저장한다
            for(var i=0; i<modifiedKeyIndex.length; i++){
                
                // 수정된 값
                var editYmd = app.lookup("dsPensnGiveDcsnList").getRowData(modifiedKeyIndex[i]).PENSN_GIVE_STTS_OCRN_YMD;
                var editSeq = app.lookup("dsPensnGiveDcsnList").getRowData(modifiedKeyIndex[i]).TASKWK_OCRN_SQNCE;
                
                // 필터 조건
                var condition = "PENSN_GIVE_STTS_OCRN_YMD == " + "'" + editYmd + "'" + " && TASKWK_OCRN_SQNCE == " + "'" + editSeq + "'"
                
                // 수정된 row 값의 필터 조건으로 해당 row에 동일한 값이 1개 이상 나오면 중복이 발생한 것
                if(app.lookup("dsPensnGiveDcsnList").getConditionalRowCount(condition) > 1){
                    
                    util.Msg.alert(app, "상태 발생일자 및 순서의 값이 중복인지 확인해주세요.");
                    return false;

                }else {
                    // 수정 가능 상태로 변경
                    editStatus = true;
                    
                }

            }
            
            // 수정 가능 상태일 때, 메세지 출력                        
            if(editStatus == true){
                
                util.Msg.confirm(app, "상태발생순서를 저장하시겠습니까?", null, function(){
    
                    // 수정된 DataSet 전달 후 순번 Update 호출
                    util.Submit.send(app, "subSavePensnGiveDcsnSeq", function(pbSuccess){
                        
                        if(pbSuccess) {
                
                            // 화면 재처리
                            doList();
                        
                        }
    
                    });
                    
                }, function(){
                     /*취소버튼 콜백*/            
                }, "알림", null, true);
                
            }

        }

    }else{
        util.Msg.alert(app, "수정된 상태발생순서가 없습니다.");
        return false;
    }
    
}

/*
 * 사용자 정의 컨트롤에서 restore 이벤트 발생 시 호출.
 * 취소 클릭 이벤트
 */
function onComBtnGrid1Restore(e){
    var comBtnGrid1 = e.control;
    app.lookup("dsPensnGiveDcsnList").revert();
    app.lookup("grdList").redraw();
}
