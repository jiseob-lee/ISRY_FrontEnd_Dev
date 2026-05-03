/************************************************
 * @파일명 : RsfrInstDetail.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2023. 1. 3. 오후 5:32:55
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msCrudType = "";
var untTaskwk    = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", "");

var userId         = util.Auth.getUserInfo(app, "USER_ID");  // 사용자ID
var userNm         = util.Auth.getUserInfo(app, "USER_NM");  // 사용자명
var enfsnNo       = util.Auth.getUserInfo(app, "ENFSN_NO");                 // 종사자 번호
var instNm        = util.Auth.getUserInfo(app, "INST_NM");                  // 기관명
var instNo        = util.Auth.getUserInfo(app, "INST_NO");                  // 기관 번호
var sWrdTelNo     = (util.Auth.getUserInfo(app, "WRD_TELNO")) == null ? "" : (util.Auth.getUserInfo(app, "WRD_TELNO").replace("-", "").replace("-", ""));
var sMblNo        = (util.Auth.getUserInfo(app, "MOBILE"))    == null ? "" : (util.Auth.getUserInfo(app, "MOBILE").replace("-", "").replace("-", ""));
var sEmail        = (util.Auth.getUserInfo(app, "MOBILE"))    == null ? "" : (util.Auth.getUserInfo(app, "EMAIL").replace("-", "").replace("-", ""));

/* 2023.04.12 Taesoo Song 권한처리를 위해 추가. */
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");          // 권한목록
var groupAuthrtSeCd = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");         // 종사자역할구분
var agencyContacts = (util.Auth.getUserInfo(app, "AGENCY_CONTACTS").split("/"))[3]; // 기관유형
var gency = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");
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
        
        /* 첨부파일조회*/
        app.lookup("cmnsinglefileupload1").getFiles();   
        
        var vcBrno = app.lookup("ipb_BRNO");
        var sBrnoVal = vcBrno.value;
        
        if(! ValueUtil.isNull(sBrnoVal)){
            var vcViewBrno = app.lookup("ipb_ViewBrno");
            var vsFormatVal = brnoFormatter(sBrnoVal, 1);
            vcViewBrno.putValue(vsFormatVal);  
                
        }
        if (pbSuccess) {
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
               
        fn_setDtlCrud("READ");
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grpContents1", "MSG")) return false;
//    if (!util.Grid.isModified(app, "grpContents2", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
//    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            // undefined
            var sType   = app.lookup("subSave").getMetadata("TYPE");
            var sInstNo = app.lookup("subSave").getMetadata("INST_NO");
            
            console.log(sType);
            console.log(sInstNo);
            
            if(sType == "I" || sType == "U"){
                
                if('' != sInstNo && null != sInstNo){
                    /* 재조회용*/
                    util.DataMap.setValue(app, "dmSearch", "INST_NO", sInstNo);
                }
                doList("save");
            }else{ 
                
                if(sType == "D"){
                    if(undefined == sInstNo || '' == sInstNo || null == sInstNo){
                        console.log("삭제");
                        console.log(sInstNo);
                        var psTitle = "기관 삭제";
                        var psMsgId = "삭제 처리되었습니다.";
                        
                        util.Msg.alert(app, psMsgId, null, function(){}, psTitle);
                        app.close();                
                    }
                }
            }
        }
    });
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    
//    console.log(msCrudType);
    
    if (psType == "READ") {
        
        msCrudType = "READ";
        
        util.Control.setReadOnly(app, true, ["grp5", "grp9"]);
        
        var dEnfsnNo = app.lookup("dsRsfrInstMngDetail").getValue(0, "PIC_ENFSN_NO");
        var dOgdpInstNo = app.lookup("dsRsfrInstMngDetail").getValue(0, "OGDP_INST_NO");
        
        /* 2023.04.12 종사자 역할구분이 동일기관의 총괄, 각사업담당자, 담당자일 경우만 수정 버튼 노출 */
        if(dEnfsnNo == enfsnNo || instNo == dOgdpInstNo &&((groupAuthrtSeCd+'').substr(1, 2) == '10' || (groupAuthrtSeCd+'').substr(1, 2) == '20')){
            util.Control.setVisible(app, false, ["btnSave", "btnRestore"]); /* 저장, 취소*/
            util.Control.setVisible(app, true, ["btnUpdate", "btnDelete", "btnClose"]); /* 수정, 삭제, 닫기*/
        } else {
            util.Control.setVisible(app, false, ["btnSave", "btnRestore"]); /* 저장, 취소*/
            util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]); /* 수정, 삭제*/
            util.Control.setVisible(app, true, ["btnClose"]); /* 수정, 삭제, 닫기*/
        }
        
        /* 담당자검색btn*/
        var grpFomLot = app.lookup("grp13").getLayout();
        grpFomLot.setColumnVisible(1, false);
        
    } else {
        
        if (psType == "CREATE") {
            
            msCrudType = "CREATE";
            
            util.Control.setReadOnly(app, false, ["grp5", "grp9"]);
            util.Control.setVisible(app, true, ["btnSave"]); /* 저장*/
            util.Control.setVisible(app, false, ["btnUpdate", "btnDelete", "btnRestore"]); /* 수정, 삭제, 취소*/
            
        } else if (psType == "UPDATE") {
            
            msCrudType = "UPDATE";
            
            util.Control.setReadOnly(app, false, ["grp5", "grp9"]);
            util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);   /* 저장, 취소*/
            util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]); /* 수정, 삭제*/
            
            /* 담당자검색btn*/
            var grpFomLot = app.lookup("grp13").getLayout();
            grpFomLot.setColumnVisible(1, true);           
        }
    }
    
    util.Control.redraw(app, "tab1");
}

/**
 * 사업자등록번호 포매팅
 * @param {Stirng} value 사업자등록번호 값
 * @param {Stirng} type 마스킹여부 숫자
 */
function brnoFormatter (value, type){
    
    if (value == null || value == "") {
        return "";
    }
    
    var regex = /[^0-9]/g; // 숫자가 아닌 문자열을 선택하는 정규식
    var num = value.replace(regex, "");
    
    var formatNum = '';
    
    try {
        
//        if (num.length == 10) {
            if (type == 0) {
                formatNum = num.replace(/(\d{3})(\d{2})(\d{5})/, '$1-****-$3');
            } else {
                formatNum = num.replace(/(\d{3})(\d{2})(\d{5})/, '$1-$2-$3');
            }
//        }
    } catch (e) {
        formatNum = num;
        console.log(e);
    }
    return formatNum;    
}

/**
 * 사업자등록번호 입력 후 사업자구분코드 셋팅
 * 공동코드 (사업자구분코드(BZMN_SE_CD))
    001: 개인과세사업자                           / 사업자등록번호 가운데 두자리 : 01 ~ 79
    002: 개인면세사업자                           / 사업자등록번호 가운데 두자리 : 90 ~ 99
    003: 법인이아닌종교단체                       / 사업자등록번호 가운데 두자리 : 89
    004: 아파트관리사무소, 다단계판매업자 등      / 사업자등록번호 가운데 두자리 : 80
    005: 영립법인의 본점                          / 사업자등록번호 가운데 두자리 : 81, 86
    006: 비영리법인, 법인격없는 사단이나 재단 등  / 사업자등록번호 가운데 두자리 : 82
    007: 국가, 지방자치단체 등                    / 사업자등록번호 가운데 두자리 : 83
    008: 외국법인                                 / 사업자등록번호 가운데 두자리 : 84 
    009: 영리법인의 지점                          / 사업자등록번호 가운데 두자리 : 85
 * @param {String} brno
 */
function settingBzmnDcd(brno){
    
    /* 사업자구분코드 BZMN_SE_CD(공통코드명)*/
    
    // 000-00-000000
    if(ValueUtil.isNull(brno)) return false;
    
    var regex = /[^0-9]/g; // 숫자가 아닌 문자열을 선택하는 정규식
    var num = brno.replace(regex, "");
    
    var settingNum = num;    
    
    var bzmnDcd = num.substr(3, 2);                 /* 개인법인 구분코드 2자리*/
    var seCode  = ValueUtil.fixNumber(bzmnDcd);     /* 범위확인위해 숫자변경*/
    
    if (seCode >= 01 && seCode <= 79){
//        console.log("001/개인사업자");
        settingNum = '001';
    }else if(seCode >= 90 && seCode <= 99){
//        console.log("002/개인면세사업자");
        settingNum = '002';
    }else if(seCode == 89){
//        console.log("003/법인이아닌종교단체");
        settingNum = '003';
    }else if(seCode == 80){
//        console.log("004/아파트관리사무소, 다단계판매업자 등");
        settingNum = '004';
    }else if(seCode == 81 || seCode == 86){
//        console.log("005/영립법인의 본점");
        settingNum = '005';
    }else if(seCode == 82){
//        console.log("006/비영리법인, 법인격없는 사단이나 재단 등");
        settingNum = '006';
    }else if(seCode == 83){
//        console.log("007/국가, 지방자치단체 등");
        settingNum = '007';
    }else if(seCode == 84){
//        console.log("008/외국법인");
        settingNum = '008';
    }else if(seCode == 85){
//        console.log("009/영립법인의 지점");
        settingNum = '009';
    }
    
    return settingNum;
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
//    util.Auth.setBtnUseAuth(app, ["btnSave"], ["btnUpdate"], ["btnDelete"], null);    
    /* 버튼 visible 처리*/
    var voInitValue = app.getHostProperty("initValue");
    fn_setDtlCrud(voInitValue["TYPE"]);        
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    if(voInitValue){
        
//        console.log(voInitValue["INST_NO"]);
//        console.log(voInitValue["TYPE"]);
    
        util.Submit.send(app, "subOnload", function(pbSuccess){
            if(pbSuccess){
                
                /* 상세정보 조회*/
                if("READ" == voInitValue["TYPE"]){
                    
                    util.DataMap.setValue(app, "dmSearch", "INST_NO", voInitValue["INST_NO"]);
                    
                    doList();
                }else if("CREATE" == voInitValue["TYPE"]){
                    
                    /* dataSet 신규row추가*/
                    app.lookup("dsRsfrInstMngDetail").addRow();
                    app.lookup("dsRsfrInstMngDetail").setRowState(0, cpr.data.tabledata.RowState.INSERTED );                    
                    app.lookup("dsRsfrInstMngDetail").setValue(0, "INST_NO", voInitValue["INST_NO"]);
                    
                    app.lookup("dsRsfrInstMngDetail").setValue(0, "PIC_NM"          , userNm);
                    app.lookup("dsRsfrInstMngDetail").setValue(0, "PIC_ENFSN_NO"    , enfsnNo);
                    app.lookup("dsRsfrInstMngDetail").setValue(0, "PIC_TELNO"       , sWrdTelNo);
                    app.lookup("dsRsfrInstMngDetail").setValue(0, "PIC_MBL_TELNO"   , sMblNo);
                    app.lookup("dsRsfrInstMngDetail").setValue(0, "PIC_EML_ADDR"    , sEmail);
                    app.lookup("dsRsfrInstMngDetail").setValue(0, "UNT_TASKWK_SE_CD", untTaskwk);
                    app.lookup("dsRsfrInstMngDetail").setValue(0, "PIC_INST_NO"     , instNo);
                    app.lookup("dsRsfrInstMngDetail").setValue(0, "PIC_INST_NM"    , instNm);
                    
                    util.DataMap.setValue(app, "dmSearch", "INST_NO", voInitValue["INST_NO"]);
                    
                    util.Control.redraw(app, "grpData");
                }
            }                        
        });    
    }
}

/*
 * "담당자 검색" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    /* 단위업무구분코드*/
    var initValue = { "LINK_UNT_TASKWK_SE_CD" : null};
    if(untTaskwk == 'U15'){

    }else{
        initValue = { "LINK_UNT_TASKWK_SE_CD" : untTaskwk};
    }
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자 검색", 940, 560, function(e) {
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            app.lookup("dsRsfrInstMngDetail").setValue(0, "PIC_ENFSN_NO"  , returnValue.getValue("MEMBER_NO"));              
            app.lookup("dsRsfrInstMngDetail").setValue(0, "PIC_NM"        , returnValue.getValue("FLNM"));              
            app.lookup("dsRsfrInstMngDetail").setValue(0, "PIC_TELNO"     , returnValue.getValue("WRD_TELNO"));              
            app.lookup("dsRsfrInstMngDetail").setValue(0, "PIC_MBL_TELNO" , returnValue.getValue("MBL_TELNO"));              
            app.lookup("dsRsfrInstMngDetail").setValue(0, "PIC_EML_ADDR"  , returnValue.getValue("EML_ADDR"));              
            app.lookup("dsRsfrInstMngDetail").setValue(0, "PIC_INST_NO"  , returnValue.getValue("INST_NO")); // 담당자 기관 번호          
            app.lookup("dsRsfrInstMngDetail").setValue(0, "PIC_INST_NM"  , returnValue.getValue("INST_NM"));              
//            setTimeout(function () {
//                var dmOrgDetail = app.lookup("dmOrgDetail");
//                dmOrgDetail.setValue("PIC_ENFSN_NO", returnValue.getValue("MEMBER_NO"));  // 담당자 종사자 번호
//            }, 300);

            util.Control.redraw(app, "grp9");
        }
    },initValue);    
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddrClick(e){
    var searchinputAddr = e.control;

    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(e) {
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            
//              console.log(returnValue.getValue("ROAD_ADDR"));
//              console.log(returnValue.getValue("DETAIL_ADDR"));
//              console.log(returnValue.getValue("ZIP_NO"));
//              console.log(returnValue.getValue("ZIP_NO"));
//              console.log(returnValue.getValue("SGG_NM"));
            

//            var admCode = returnValue.getValue("ADM_CODE");
//            var admCodeSi = admCode.substring(0, 2) + "00000000";
//            var admCodeSgg = admCode.substring(0, 5) + "00000";
//            
//            var dmOrgDetail = app.lookup("dmOrgDetail");
//            dmOrgDetail.setValue("CTPV_LINK_PBADMS_RGN_CD", admCodeSi);
//            dmOrgDetail.setValue("SGG_LINK_PBADMS_RGN_CD", admCodeSgg);
//            dmOrgDetail.setValue("EMD_LINK_PBADMS_RGN_CD", admCode);
//            
//            var cmb4 = app.lookup("cmb6");
//            var cmb4Items = cmb4.getItems();
//            for (var i = 0; i < cmb4Items.length; i++) {
//                if ((tmp3 + (tmp4 != null && tmp4.trim() != "" ? " - " : "") + tmp4).trim() == cmb4Items[i].label.trim()) {
//                    cmb4.value = cmb4Items[i].value;
//                    break;
//                }
//            }
        }
    });    
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    /* 유효성체크*/
    if (!util.validate(app, "grpContents1")) return false;
    if (!util.validate(app, "grpContents2")) return false;
    
    
    var psTitle = "자원제공기관";
    var psMsgId = "입력하신 자원제공기관을 저장 하시겠습니까?";
    
    util.Msg.confirm(app, psMsgId, null, function(){
        
        /* 확인버튼callBack*/
        
        var vcFileUpload = app.lookup("cmnsinglefileupload1");
        vcFileUpload.send(doSave);          
        
    }, function(){
         /* 취소버튼callBack*/
    }, psTitle, null, true);
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    
    app.lookup("dsRsfrInstMngDetail").setRowState(0, cpr.data.tabledata.RowState.UPDATED);
    /* 버튼 visible 처리*/
    fn_setDtlCrud("UPDATE"); 
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    
    /* rowData 삭제상태변경*/    
    app.lookup("dsRsfrInstMngDetail").setRowState(0, cpr.data.tabledata.RowState.DELETED);
    
    var psTitle = "자원제공기관";
    var psMsgId = "자원제공기관을 삭제 하시겠습니까?";
    
    util.Msg.confirm(app, psMsgId, null, function(){
        
        doSave();
    }, function(){
         /* 취소버튼callBack*/
    }, psTitle, null, true);    
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
//    app.lookup("dsRsfrInstMngDetail").setRowState(0, cpr.data.tabledata.RowState.UNCHANGED);
    app.lookup("dsRsfrInstMngDetail").revert();
    
    app.lookup("tab1").redraw();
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
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb_ViewBrnoKeyup(e){
    var ipb_ViewBrno = e.control;
    
    if (ipb_ViewBrno.displayText.length < 10) return;
    
    var vsFormatVal = brnoFormatter(ipb_ViewBrno.displayText, 1);
    ipb_ViewBrno.putValue(vsFormatVal);       
    
}

/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb_ViewBrnoBlur(e){
    var ipb_ViewBrno = e.control;
    
    if (!ValueUtil.isNull(ipb_ViewBrno.value)) {
        var vsNewVal = ipb_ViewBrno.value;
        
        app.lookup("ipb_BRNO").value = vsNewVal.split('-').join('');
        
        if (!util.Validator.checkBRNO((ipb_ViewBrno.value))){
            
            util.Msg.alert(app, "WRN-M016", ipb_ViewBrno.fieldLabel, function(){
                
                /* 사업자등록번호 초기화(형식x)*/
//                app.lookup("ipb_ViewBrno").value = "";
                app.lookup("ipb_BRNO").value = "";          /* 사업자번호*/
                app.lookup("cmb_BZMN_SE_CD").value = "";    /* 사업자구분코드*/
                
            }, null, ipb_ViewBrno);
        }else{
            /* 사업자구분코드 셋팅*/
            util.Control.setValue(app, "cmb_BZMN_SE_CD", settingBzmnDcd(app.lookup("ipb_BRNO").value));
        }
    }else {
        app.lookup("ipb_BRNO").value = "";          /* 사업자번호*/
        app.lookup("cmb_BZMN_SE_CD").value = "";    /* 사업자구분코드*/
    }    
}

