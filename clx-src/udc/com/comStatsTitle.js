//공통 유틸(Util) 클래스
var util = createCommonUtil();

/**
 * 그리드가 팝 아웃 되어있는지 여부.
 */
var mbPopOuted = false;
/**
 * 원래 부모에 속해 있었을 때의 레이아웃 컨스트레인트.
 */
var moOriginalConstraint = null;
/** 
 * 그리드의 원래 부모.
 * @type cpr.controls.Container 
 */
var moOriginalParent = null;
/** 
 * 그리드가 팝아웃 되었을 때 부모역할을 할 래퍼.
 * @type cpr.controls.Container 
 */
var moWrapper = null;

var moHostApp = null;
var mcCtrl = null;

function onBodyLoad( /* cpr.events.CEvent */ e) {
    mcCtrl = app.getAppProperty("ctrl");
    
    if (mcCtrl) {
        
        if (mcCtrl instanceof cpr.controls.UDCBase) {
            app.lookup("optTilte").value = mcCtrl.fieldLabel;
            
            mcCtrl.getEmbeddedAppInstance().getContainer().getChildren().forEach(function(ctrl) {
                if (ctrl.type == "grid") {
                    mcCtrl = ctrl;
                    return false;
                }
            });
        } else {
            app.lookup("optTilte").value = mcCtrl.fieldLabel;
        }
        
        if (mcCtrl.type == "grid") {
            if (mcCtrl.dataSet) {
                app.setAppProperty("rowCount", mcCtrl.dataSet.getRowCount());
            } else {
                app.setAppProperty("rowCount", "0");
            }
        }
    }
    
    //다운로드 권한이 없으면... 엑셀버튼 숨김
    if (util.Auth.getMenuInfo(app, "DOWNLD_YN") !== "Y") {
        //app.setAppProperty("showExportExcel", false);
    }
    
    //모바일 화면이면... 엑셀버튼 숨김
    var mainApp = util.getMainApp(app);
    if (mainApp) {
        if (mainApp.getContainer().userAttr("adaptive-screen") === "true") {
            app.setAppProperty("showExportExcel", false);
            
            var layout = app.lookup("grpTitle").getLayout();           
            layout.setColumnVisible(3, false);           
        }
    }
    
    //	//View-Port에 대한 확대보기 사용여부에 따른 이벤트 추가
    //	var vbUseViewPartPopout = true;//어플리케이션 설정에서 사용 유/무 설정 가능
    //	try{
    //		var dmAppConfig = app.getRootAppInstance().callAppMethod("getAppConfig");
    //		vbUseViewPartPopout = dmAppConfig.getValue("userViewPartPopOut") === "N" ? false : true;
    //	}catch(ex){vbUseViewPartPopout = false;}
    //	
    //	if(vbUseViewPartPopout){
    //		app.lookup("optTilte").addEventListener("dblclick", function(e){
    //			if(mbPopOuted === true){
    //				doClosePopView();
    //			}else{
    //				doPopoutView();
    //			}
    //		});
    //	}
}

/*
 * "엑셀출력" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnExcelExportClick( /* cpr.events.CMouseEvent */ e) {
    /** @type cpr.controls.Grid */
    var vcCtrl = mcCtrl;
    var exportTitle = !ValueUtil.isNull(app.getAppProperty("exportExcelTitle")) ? app.getAppProperty("exportExcelTitle") : app.lookup("optTilte").value;
    /*
     * 2023.08.01 추가 - Jeong.Won.Je
     * Control의 displayExp 기능을 이용하여 Grid에 값을 출력할때
     * useFormat = true인 경우 Control에 바인딩된 값만 Excel에 출력된다.
     * useFormat = false인 경우 Control에 설정된 displayExp 값이 Excel에 출력된다.    
     */
    var options = {
        "useFormat" : app.getAppProperty("useFormat")
    }
    
    /** @type cpr.controls.Grid */
    var vcGrid = app.getAppProperty("ctrl");
    
    if (vcGrid.getRowCount() < 1) {
        util.Msg.alert(app, "조회된 내역이 없습니다.");
        return false;
    }
    
    var dmDownload = app.lookup("dmDownload");
    dmDownload.setValue("exportTitle", exportTitle);
    dmDownload.setValue("writeDownloadReason", app.getAppProperty("writeDownloadReason"));
    
    util.Submit.send(app, "subDownload", function(pbSuccess) {
        
        if (pbSuccess) {
            
            //if (dmDownload.getValue("registeredDownload") != "1") {
                //util.Msg.alert(app, "엑셀 다운로드는 개인정보 보호 대상입니다.\n보안담당자나 시스템 담당자에게\n별도 신청하시기 바랍니다.");
                //return;
            //}
            
            //if (dmDownload.getValue("personalInfo") == "1") {
            if (app.getAppProperty("writeDownloadReason")) {
                
                util.Dialog.open(app, "app/itgcms/sysmgmt/09_exceldownload/BulkPersonalInfoDownload", "개인정보 다운로드 사유 입력", 675, 410, function(e) {
                    
                    var dialog = e.control;
                    
                    if (dialog.returnValue != null && dialog.returnValue == "SUCCESS") {
                        // 개인정보가 포함시 권한이 있을경우
                        var _app = vcCtrl.getAppInstance();
                        util.Grid.exportData(_app, vcCtrl.id, exportTitle, null, "xlsx", null, !app.getAppProperty("exportHiddenColumns"), app.getAppProperty("exportExcludePart"), options);
                    }
                }, {
                    "smsToken2": dmDownload.getValue("smsToken2"),
                    "exportTitle": dmDownload.getValue("exportTitle"),
                    "vcGrid": vcGrid
                });
                
            } else {
                // 개인정보가 포함되지 않은 엑셀 다운로드
                var _app = vcCtrl.getAppInstance();
                util.Grid.exportData(_app, vcCtrl.id, exportTitle, null, "xlsx", null, !app.getAppProperty("exportHiddenColumns"), app.getAppProperty("exportExcludePart"), options);
            }
        }
    });
}

/*
 * Body에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
    
    if (e.property == "rowCount") {
        app.lookup("optRowCount").redraw();
              
    } else if (e.property == "showExportExcel") {
        if (app.getAppProperty("showExportExcel") === false) {
            app.lookup("grpTitle").getLayout().setColumnVisible(3, false);
        }
    } else if (e.property == "title") {
        app.lookup("optTilte").value = e.newValue;
    }
}

/**
 * 선택된 View-Port를 화면 최상위로 올려, 확대보기 처리한다.
 */
function doPopoutView() {
    /** @type cpr.controls.Grid */
    var vcGrid = app.getAppProperty("ctrl");
    if (vcGrid == null) return;
    
    if (mbPopOuted === true) return;
    
    var vcViewCtrl = vcGrid.getParent();
    
    moHostApp = vcGrid.getAppInstance();
    
    // 팝 아웃 시키기전 필요한 상태들을 백업 함.
    moOriginalParent = vcViewCtrl.getParent();
    moOriginalConstraint = moOriginalParent.getConstraint(vcViewCtrl);
    
    // 원래 부모로 부터 그리드 제거.
    moOriginalParent.removeChild(vcViewCtrl);
    
    // 플로팅 시킬 그룹
    moWrapper = new cpr.controls.Container();
    moWrapper.style.css({
        position: "fixed",
        top: "50px",
        right: "50px",
        bottom: "50px",
        left: "50px",
        background: "white", // 배경을 가려 줘야 함.
    });
    
    // 닫기 버튼 생성 및 추가.
    var closeButton = new cpr.controls.Button();
    closeButton.value = "닫기";
    closeButton.addEventListenerOnce("click", (function() {
        doClosePopView();
    }));
    
    moWrapper.addChild(closeButton, {
        bottom: "10px",
        width: "80px",
        height: "25px",
        left: "calc(50% - 40px)"
    });
    
    // 플로팅 될 그룹에 그리드 추가.
    moWrapper.addChild(vcViewCtrl, {
        top: "5px",
        right: "5px",
        bottom: "45px",
        left: "5px"
    });
    
    // 그룹을 플로팅 시킴.
    moHostApp.getRootAppInstance().floatControl(moWrapper);
    
    // 플로팅 된 그룹에 애니메이션 재생.
    moWrapper.style.animateFrom({
        "transform": "translateZ(-300px)"
    }, 0.3, cpr.animation.TimingFunction.EASE_OUT_BACK);
    
    mbPopOuted = true;
}

/**
 * View-Port 확대보기 되돌리기
 * 확대보기 처리된 컨트롤을 다시 원래상태로 되돌린다.
 */
function doClosePopView() {
    /** @type cpr.controls.Grid */
    var vcGrid = app.getAppProperty("ctrl");
    if (vcGrid == null) return;
    
    if (mbPopOuted === false) return;
    
    var vcViewCtrl = vcGrid.getParent();
    
    // 래퍼로 부터 그리드 제거.
    moWrapper.removeChild(vcViewCtrl);
    
    // 원래 부모에 그리드를 다시 추가.
    moOriginalParent.addChild(vcViewCtrl, moOriginalConstraint);
    
    // 플롯된 래퍼를 제거.
    moWrapper.getParent().removeChild(moWrapper);
    moWrapper = null;
    
    // 그리드에 애니메이션 추가.
    vcViewCtrl.style.animateFrom({
        "transform": "translateZ(100px)",
        "opacity": "0"
    }, 0.1);
    
    mbPopOuted = false;
}

