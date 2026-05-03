/************************************************
 * @파일명 : icbtgInsert.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 6. 24. 오후 5:52:41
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
    
//    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
//    
//    // 그리드 내 컬럼 유효성 체크
//    if (!util.validate(app, "grdId")) return false;

    util.Msg.confirm(app, "인큐베이팅을 등록 하시겠습니까?", null, function(){
        // 저장 서브미션 호출
        util.Submit.send(app, "subSave", function(pbSuccess){
            
            var retVal = app.lookup("subSave").getMetadata("retVal");
            //console.log('인큐베이팅 등록 pbSuccess : ' + pbSuccess)
            //console.log('인큐베이팅 등록 retVal : ' + retVal)
            if( pbSuccess && retVal >= 1 ){//등록성공  
             
                util.Msg.notify(app, "INF-M000", "등록 되었습니다."); 
                app.close({type : "insertSuccess"});
                 
            } else if ( pbSuccess && retVal == 0 ){//중복된 인큐베이팅 기간이 있습니다.
            
                util.Msg.alert(app, "중복된 인큐베이팅 기간이 있습니다.", null, null, '등록 실패 안내');
                   
            } else {
                
                util.Msg.alert(app, "Error 발생.", null, null, '등록 실패 안내');
                
            }
            
        });
        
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
    var voInitValue = app.getHostProperty("initValue");
    var vcGrp = app.lookup("grp1");
    var vcGrpLayout = vcGrp.getLayout();
    var vcDsList = app.lookup("dsList");    
    
    console.log(voInitValue.type);
    if(voInitValue.type == "READ"){
        console.log("상세");
        var vsDataMap = voInitValue.userData.itemData;
        console.log(vsDataMap);
        
        vcGrpLayout.setRowVisible(1, false);
        util.Control.setVisible(app, false, ["btn1", "btnSave", "btnRestore"]);
        util.Control.setReadOnly(app, true, "grpData");
        
        vcDsList.clear();
        vcDsList.insertRow(0);
        vcDsList.setValue(0, "INDEX_SN", vsDataMap.INDEX_SN);
        vcDsList.setValue(0, "CONSTT_ID", vsDataMap.CNSLTNT_ID);
        vcDsList.setValue(0, "CONSTT_NM", vsDataMap.CNSLTNT_NM);
        vcDsList.setValue(0, "INCUBA_WORK_YMD", vsDataMap.WORK_YMD);
        vcDsList.setValue(0, "NTABRD_EVL_YN", vsDataMap.NTABRD_EVL_YN);
        vcDsList.setValue(0, "CHTT_EVL_YN", vsDataMap.CHTT_EVL_YN);
        console.log(vcDsList.getRowData(0));
        
        
    } else if(voInitValue.type == "CREATE"){
        console.log("등록");
        app.lookup("dsList").clear();
        app.lookup("dsList").insertRow(0);
        
        vcGrpLayout.setRowVisible(2, false);
        util.Control.setVisible(app, false, ["btnSave", "btnUpdate", "btnDelete", "btnRestore"]);
        
        if (voInitValue.deptCd) {
            app.lookup("dmSearch").setValue("DEPT_CD", voInitValue.deptCd);
            
            var searchDeptCd = app.lookup('dmSearch').getValue('DEPT_CD');
            console.log("부서코드: ", searchDeptCd);
        }
        
        //app.lookup("comSearchInput1").focus();
    }
    
    vcGrp.redraw();
        
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
//    var voInitValue = app.getHostProperty("initValue");
//    var vcGrp = app.lookup("grpData");
//    var vcGrpLayout = vcGrp.getLayout();
//    var vcDsList = app.lookup("dsList");    
//    
//    console.log(voInitValue["type"]);
//    if(voInitValue["type"] == "READ"){
//        console.log("상세");
//        var vsDataMap = voInitValue["userData"].itemData;
//        console.log(vsDataMap);
//        
//        vcGrpLayout.setRowVisible(1, false);
//        
//        vcDsList.clear();
//        vcDsList.insertRow(0);
//        vcDsList.setValue(0, "INDEX_SN", vsDataMap.INDEX_SN);
//        vcDsList.setValue(0, "CONSTT_ID", vsDataMap.CNSLTNT_ID);
//        vcDsList.setValue(0, "CONSTT_NM", vsDataMap.CNSLTNT_NM);
//        vcDsList.setValue(0, "INCUBA_WORK_YMD", vsDataMap.WORK_YMD);
//        vcDsList.setValue(0, "NTABRD_EVL_YN", vsDataMap.NTABRD_EVL_YN);
//        vcDsList.setValue(0, "CHTT_EVL_YN", vsDataMap.CHTT_EVL_YN);
//        console.log(vcDsList.getRowData(0));
//        
//        vcGrp.redraw();
//        
//    } else if(voInitValue["type"] == "CREATE"){
//        app.lookup("dsList").clear();
//        app.lookup("dsList").insertRow(0);
//        console.log("등록");
//        
//        vcGrpLayout.setRowVisible(2, false);
//    }

}

/*
 * 사용자 정의 컨트롤에서 range-value-change 이벤트 발생 시 호출.
 * 기간선택 컴포넌트 value-change 이벤트 (e.userData["startDate"], e.userData["endDate"])
 */
function onCmnDaterangePicker1RangeValueChange(e){
    var cmnDaterangePicker1 = e.control;
    
    if((e.userData["startDate"] != null || e.userData["startDate"] != "") && (e.userData["endDate"]) != null || e.userData["endDate"] != ""){
        app.lookup("rdb1").focus();
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e){
    var rdb1 = e.control;
    
    app.lookup("rdb2").focus();
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb2SelectionChange(e){
    var rdb2 = e.control;
    
    app.lookup("btn1").focus();
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    var _isModified = app.lookup("dsList").isModified();
    console.log(app.lookup("dsList").isModified());
    
    if(_isModified){
        util.Submit.send(app, "subUpdate", function(pbSuccess){
            if(pbSuccess){
                app.close({type : "updateSuccess"});
            } else {
                alert("실패");
            }
        
        });        
    } else {
        util.Msg.alert(app, "INF-M006")
        return false;
    }
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    
    util.Control.setReadOnly(app, false, "grpData");
    app.lookup("comSearchInput1").readOnly = true;
    util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]);
    util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
    util.Control.setFocus(app, "dti1");
    
    app.lookup("dsList").commit();
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    
    util.Submit.send(app, "subDelete", function(pbSuccess){
        if(pbSuccess){
            app.close({type : "deleteSuccess"});
        } else {
            alert("실패");
        }
    });
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    util.Control.setReadOnly(app, true, "grpData");
    util.Control.setVisible(app, true, ["btnUpdate", "btnDelete"]);
    util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
    
    app.lookup("dsList").revert();
}

/*
 * "등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
//    var consttId = app.lookup("sipb1").value;
//    if(consttId == null | consttId == ""){   // 상담사명이 없을때
//            
//        util.Msg.alert(app, "WRN-M001", ["상담원명"])
//        return false;
//    
//    }
    
    // 유효성 검사
    var vcEftvnsCol = [
        "comSearchInput1"
        , "cmnDaterangePicker1"
        , "rdb1"
        , "rdb2"        
    ];
    
    for(var i in vcEftvnsCol) {
        var vcEftvnsVal = util.Control.getValue(app, vcEftvnsCol[i]);
        var vcDaterPicker = app.lookup(vcEftvnsCol[i]);
        
        if(vcEftvnsVal == undefined || vcEftvnsVal == null || vcEftvnsVal == "") {
            if(vcEftvnsCol[i] == "cmnDaterangePicker1") {
                if((vcDaterPicker["startDate"] == null || vcDaterPicker["startDate"] == "") && (vcDaterPicker["endDate"] == null || vcDaterPicker["endDate"] == "")) {
                    console.log(vcEftvnsCol[i] + "( startDate = " + vcDaterPicker["startDate"] + " / endDate = " + vcDaterPicker["endDate"] + " )" + "의 값이 없습니다.");
                } else {
                    console.log(vcDaterPicker["startDate"]);
                    console.log(vcDaterPicker["endDate"]);
                    continue;
                }
            }
            
            var noInputId = app.lookup(vcEftvnsCol[i]);
            util.Msg.alert(app, "[" + noInputId["fieldLabel"] + "] 을 입력하지 않았습니다.", null, function(){
               // noInputId.focus();
            }, "항목 미입력");
            return;
        } else {
            console.log(vcEftvnsCol[i] + " = " + vcEftvnsVal);
        }
    }
    
    doSave();
}

/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    app.close({type : "btnClose"});
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti1ValueChange(e){
    var dti1 = e.control;
    
    app.lookup("rdb1").focus();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e){
    var comSearchInput1 = e.control;
    
//    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자 검색", 940, 760, function(e){
//
//        var dialog = e.control;
//        var retValue = dialog.returnValue;
//        console.log(retValue);
//        
//        /*
//         * returnValue 처리
//         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
//         */        
//        if(!ValueUtil.isNull(retValue)){
//            var consttNm = retValue.getValue("FLNM"); //상담원이름
//            
//            
//            var dsList = app.lookup("dsList");
//            dsList.setValue(0, "CONSTT_ID", retValue.getValue("USER_ID"));
//            
//            app.lookup("comSearchInput1").value = consttNm;
//            app.lookup("cmnDaterangePicker1").focus();
//            app.lookup("grpData").redraw();
//        }   
//    });
    
    var searchDeptCd = app.lookup('dmSearch').getValue('DEPT_CD');
    var param = {
        deptCd: searchDeptCd,
        menuRoute: "incubating"    // 메뉴 경로
    };
    
    util.Dialog.open(app, "app/couns/mngr/workaltmntmng/cyberConsultantSrch", "상담원 목록", 440, 540, function(e){
        var dialog = e.control;
        if (dialog.returnValue) { //팝업 화면이 닫힐 때 리턴 값에 따라 처리를 한다.
            var retValue = dialog.returnValue;
            
            var cnsltntId = retValue.getValue("USER_ID");   // 사용자아이디
            var consttNm = retValue.getValue("FLNM");       // 상담원이름
            
            console.log("### 선택된 상담원이름: ", consttNm);
            
            var dsList = app.lookup("dsList");
            dsList.setValue(0, "CONSTT_ID", cnsltntId);
            
            app.lookup("comSearchInput1").value = consttNm;
            app.lookup("cmnDaterangePicker1").focus();
            app.lookup("grpData").redraw();
        }
    },param);
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */  
//function onSearchinput1Click(e){
//    var comSearchInput1 = e.control;
//    onComSearchInput1Search(e);
//}